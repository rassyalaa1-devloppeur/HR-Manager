<?php

namespace App\Controller\Api;

use App\Entity\Employee;
use App\Entity\User;
use App\Repository\EmployeeRepository;
use App\Repository\DepartmentRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

final class EmployeeController extends AbstractController
{
    #[Route('/api/employee', name: 'api_employee_index', methods: ['GET'])]
    public function index(
        Request $request,
        EmployeeRepository $repository
    ): JsonResponse {

        if (!$this->isGranted('ROLE_ADMIN')) {
            $user = $this->getUser();

            if (!$user instanceof User || !$user->getEmployee()) {
                return $this->json([
                    'message' => 'Aucun employé associé à ce compte'
                ], 404);
            }

            return $this->json([
                $this->employeeToArray($user->getEmployee())
            ]);
        }

        $employees = $repository->findAll();

        $search = strtolower($request->query->get('search', ''));
        $typePoste = strtolower($request->query->get('typePoste', ''));
        $diplome = strtolower($request->query->get('dernierDiplome', ''));
        $includeArchived = $request->query->getBoolean('includeArchived');

        $employees = array_filter(
            $employees,
            function (Employee $employee) use (
                $search,
                $typePoste,
                $diplome,
                $includeArchived
            ) {
                if (!$includeArchived && $employee->isArchive()) {
                    return false;
                }

                $nomComplet = strtolower(
                    $employee->getNom() . ' ' . $employee->getPrenom()
                );

                if ($search !== '' && !str_contains($nomComplet, $search)) {
                    return false;
                }

                if (
                    $typePoste !== '' &&
                    !str_contains(strtolower($employee->getTypePoste() ?? ''), $typePoste)
                ) {
                    return false;
                }

                if (
                    $diplome !== '' &&
                    !str_contains(strtolower($employee->getDernierDiplome() ?? ''), $diplome)
                ) {
                    return false;
                }

                return true;
            }
        );

        return $this->json(array_map(
            fn(Employee $employee) => $this->employeeToArray($employee),
            array_values($employees)
        ));
    }

    #[Route('/api/employee/{id}', name: 'api_employee_show', methods: ['GET'])]
    public function show(
        int $id,
        EmployeeRepository $repository
    ): JsonResponse {

        $employee = $repository->find($id);

        if (!$employee) {
            return $this->json([
                'message' => 'Employee introuvable'
            ], 404);
        }

        if ($this->isGranted('ROLE_ADMIN')) {
            return $this->json($this->employeeToArray($employee));
        }

        $user = $this->getUser();

        if (
            !$user instanceof User ||
            !$user->getEmployee() ||
            $user->getEmployee()->getId() !== $employee->getId()
        ) {
            return $this->json([
                'message' => 'Accès interdit'
            ], 403);
        }

        return $this->json($this->employeeToArray($employee));
    }

    #[Route('/api/employee', name: 'api_employee_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $entityManager,
        DepartmentRepository $departmentRepository
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $data = $request->toArray();

            $required = [
                'nom',
                'prenom',
                'typePoste',
                'salaire',
                'dateEmbauche'
            ];

            foreach ($required as $field) {
                if (!isset($data[$field]) || $data[$field] === '') {
                    return $this->json([
                        'message' => "Le champ $field est obligatoire"
                    ], 400);
                }
            }

            $employee = new Employee();

            $employee->setNom($data['nom']);
            $employee->setPrenom($data['prenom']);
            $employee->setTypePoste($data['typePoste']);
            $employee->setSalaire((float) $data['salaire']);
            $employee->setDateEmbauche(new \DateTime($data['dateEmbauche']));

            $employee->setDateRecrutementPrevue(
                !empty($data['dateRecrutementPrevue'])
                    ? new \DateTime($data['dateRecrutementPrevue'])
                    : null
            );

            $employee->setDernierDiplome($data['dernierDiplome'] ?? null);
            $employee->setArchive(false);

            if (!empty($data['departmentId'])) {
                $department = $departmentRepository->find($data['departmentId']);

                if (!$department) {
                    return $this->json([
                        'message' => 'Department introuvable'
                    ], 404);
                }

                $employee->setDepartment($department);
            }

            $entityManager->persist($employee);
            $entityManager->flush();

            return $this->json([
                'message' => 'Employee ajouté avec succès',
                'employee' => $this->employeeToArray($employee)
            ], 201);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de l\'ajout de l\'employee',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/employee/{id}', name: 'api_employee_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        EmployeeRepository $repository,
        DepartmentRepository $departmentRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $employee = $repository->find($id);

        if (!$employee) {
            return $this->json([
                'message' => 'Employee introuvable'
            ], 404);
        }

        try {
            $data = $request->toArray();

            if (isset($data['nom'])) {
                $employee->setNom($data['nom']);
            }

            if (isset($data['prenom'])) {
                $employee->setPrenom($data['prenom']);
            }

            if (isset($data['typePoste'])) {
                $employee->setTypePoste($data['typePoste']);
            }

            if (isset($data['salaire'])) {
                $employee->setSalaire((float) $data['salaire']);
            }

            if (isset($data['dateEmbauche'])) {
                $employee->setDateEmbauche(new \DateTime($data['dateEmbauche']));
            }

            if (array_key_exists('dateRecrutementPrevue', $data)) {
                $employee->setDateRecrutementPrevue(
                    !empty($data['dateRecrutementPrevue'])
                        ? new \DateTime($data['dateRecrutementPrevue'])
                        : null
                );
            }

            if (array_key_exists('dernierDiplome', $data)) {
                $employee->setDernierDiplome($data['dernierDiplome']);
            }

            if (array_key_exists('departmentId', $data)) {
                if ($data['departmentId'] === null) {
                    $employee->setDepartment(null);
                } else {
                    $department = $departmentRepository->find($data['departmentId']);

                    if (!$department) {
                        return $this->json([
                            'message' => 'Department introuvable'
                        ], 404);
                    }

                    $employee->setDepartment($department);
                }
            }

            $entityManager->flush();

            return $this->json([
                'message' => 'Employee modifié avec succès',
                'employee' => $this->employeeToArray($employee)
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/employee/{id}', name: 'api_employee_archive', methods: ['DELETE'])]
    public function archive(
        int $id,
        EmployeeRepository $repository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $employee = $repository->find($id);

        if (!$employee) {
            return $this->json([
                'message' => 'Employee introuvable'
            ], 404);
        }

        $employee->setArchive(true);
        $entityManager->flush();

        return $this->json([
            'message' => 'Employee archivé avec succès'
        ]);
    }

    #[Route('/api/employee/{id}/restore', name: 'api_employee_restore', methods: ['PATCH'])]
    public function restore(
        int $id,
        EmployeeRepository $repository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $employee = $repository->find($id);

        if (!$employee) {
            return $this->json([
                'message' => 'Employee introuvable'
            ], 404);
        }

        $employee->setArchive(false);
        $entityManager->flush();

        return $this->json([
            'message' => 'Employee restauré avec succès'
        ]);
    }

    private function calculateAnciennete(Employee $employee): ?array
    {
        $dateEmbauche = $employee->getDateEmbauche();

        if (!$dateEmbauche) {
            return null;
        }

        $dateEmbauche = \DateTimeImmutable::createFromMutable($dateEmbauche)
            ->setTime(0, 0);

        $today = new \DateTimeImmutable('today');

        if ($dateEmbauche > $today) {
            return [
                'annees' => 0,
                'mois' => 0
            ];
        }

        $difference = $dateEmbauche->diff($today);

        return [
            'annees' => $difference->y,
            'mois' => $difference->m
        ];
    }

    private function getDernierDiplomeDocument(Employee $employee): ?array
    {
        $documents = $employee->getDocuments()->toArray();

        $diplomes = array_filter(
            $documents,
            fn($document) => strtolower($document->getTypeDocument()) === 'diplome'
        );

        if (empty($diplomes)) {
            return null;
        }

        usort(
            $diplomes,
            fn($a, $b) => $b->getDateAjout() <=> $a->getDateAjout()
        );

        $document = $diplomes[0];

        return [
            'id' => $document->getId(),
            'nomFichier' => $document->getNomFichier(),
            'url' => '/' . $document->getCheminFichier(),
            'dateAjout' => $document->getDateAjout()?->format('Y-m-d')
        ];
    }

    private function employeeToArray(Employee $employee): array
    {
        $department = $employee->getDepartment();

        return [
            'id' => $employee->getId(),
            'nom' => $employee->getNom(),
            'prenom' => $employee->getPrenom(),
            'typePoste' => $employee->getTypePoste(),
            'salaire' => $employee->getSalaire(),
            'dateEmbauche' => $employee->getDateEmbauche()?->format('Y-m-d'),
            'dateRecrutementPrevue' => $employee->getDateRecrutementPrevue()?->format('Y-m-d'),
            'anciennete' => $this->calculateAnciennete($employee),
            'dernierDiplome' => $employee->getDernierDiplome(),
            'documentDernierDiplome' => $this->getDernierDiplomeDocument($employee),
            'archive' => $employee->isArchive(),
            'department' => $department ? [
                'id' => $department->getId(),
                'nomService' => $department->getNomService(),
                'lieu' => $department->getLieu()
            ] : null
        ];
    }
}
