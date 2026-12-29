<?php

namespace App\Controller\Api;

use App\Entity\Department;
use App\Repository\DepartmentRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

final class DepartmentController extends AbstractController
{
    #[Route('/api/department', name: 'api_department_index', methods: ['GET'])]
    public function index(
        Request $request,
        DepartmentRepository $repository
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $departments = $repository->findAll();
        $search = strtolower($request->query->get('search', ''));

        if ($search !== '') {
            $departments = array_filter(
                $departments,
                function (Department $department) use ($search) {
                    return str_contains(
                        strtolower($department->getNomService()),
                        $search
                    ) || str_contains(
                        strtolower($department->getLieu() ?? ''),
                        $search
                    );
                }
            );
        }

        return $this->json(array_map(
            fn(Department $department) => $this->departmentToArray($department),
            array_values($departments)
        ));
    }

    #[Route('/api/department/{id}', name: 'api_department_show', methods: ['GET'])]
    public function show(
        int $id,
        DepartmentRepository $repository
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $department = $repository->find($id);

        if (!$department) {
            return $this->json([
                'message' => 'Department introuvable'
            ], 404);
        }

        return $this->json($this->departmentToArray($department));
    }

    #[Route('/api/department', name: 'api_department_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $data = $request->toArray();

            if (empty($data['nomService'])) {
                return $this->json([
                    'message' => 'Le nom du service est obligatoire'
                ], 400);
            }

            $department = new Department();
            $department->setNomService($data['nomService']);
            $department->setLieu($data['lieu'] ?? null);

            $entityManager->persist($department);
            $entityManager->flush();

            return $this->json([
                'message' => 'Department ajouté avec succès',
                'department' => $this->departmentToArray($department)
            ], 201);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de l\'ajout du department',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/department/{id}', name: 'api_department_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        DepartmentRepository $repository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $department = $repository->find($id);

        if (!$department) {
            return $this->json([
                'message' => 'Department introuvable'
            ], 404);
        }

        try {
            $data = $request->toArray();

            if (isset($data['nomService'])) {
                $department->setNomService($data['nomService']);
            }

            if (array_key_exists('lieu', $data)) {
                $department->setLieu($data['lieu']);
            }

            $entityManager->flush();

            return $this->json([
                'message' => 'Department modifié avec succès',
                'department' => $this->departmentToArray($department)
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/department/{id}', name: 'api_department_delete', methods: ['DELETE'])]
    public function delete(
        int $id,
        DepartmentRepository $repository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $department = $repository->find($id);

        if (!$department) {
            return $this->json([
                'message' => 'Department introuvable'
            ], 404);
        }

        try {
            $entityManager->remove($department);
            $entityManager->flush();

            return $this->json([
                'message' => 'Department supprimé avec succès'
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Impossible de supprimer ce département',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    private function departmentToArray(Department $department): array
    {
        return [
            'id' => $department->getId(),
            'nomService' => $department->getNomService(),
            'lieu' => $department->getLieu()
        ];
    }
}
