<?php

namespace App\Controller\Api;

use App\Entity\SalaryHistory;
use App\Entity\User;
use App\Repository\SalaryHistoryRepository;
use App\Repository\EmployeeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/salary-history')]
class SalaryHistoryController extends AbstractController
{
    #[Route('', name: 'api_salary_history_index', methods: ['GET'])]
    public function index(SalaryHistoryRepository $repository): JsonResponse
    {
        if ($this->isGranted('ROLE_ADMIN')) {
            $histories = $repository->findAll();
        } else {
            $user = $this->getUser();

            if (!$user instanceof User || !$user->getEmployee()) {
                return $this->json([]);
            }

            $histories = $repository->findBy([
                'employee' => $user->getEmployee()
            ]);
        }

        $data = [];

        foreach ($histories as $history) {
            $data[] = $this->salaryHistoryToArray($history);
        }

        return $this->json($data);
    }

    #[Route('/{id}', name: 'api_salary_history_show', methods: ['GET'])]
    public function show(
        int $id,
        SalaryHistoryRepository $repository
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $history = $repository->find($id);

        if (!$history) {
            return $this->json([
                'message' => 'Historique de salaire introuvable'
            ], 404);
        }

        return $this->json($this->salaryHistoryToArray($history));
    }

    #[Route('', name: 'api_salary_history_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        EmployeeRepository $employeeRepository
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $data = $request->toArray();

            if (
                !isset($data['ancienSalaire']) ||
                !isset($data['nouveauSalaire']) ||
                empty($data['dateModificatio']) ||
                empty($data['employeeId'])
            ) {
                return $this->json([
                    'message' => 'Veuillez remplir tous les champs obligatoires'
                ], 400);
            }

            if (
                !is_numeric($data['ancienSalaire']) ||
                !is_numeric($data['nouveauSalaire'])
            ) {
                return $this->json([
                    'message' => 'Les salaires doivent être numériques'
                ], 400);
            }

            $employee = $employeeRepository->find($data['employeeId']);

            if (!$employee) {
                return $this->json([
                    'message' => 'Employee introuvable'
                ], 404);
            }

            $date = \DateTime::createFromFormat(
                '!Y-m-d',
                $data['dateModificatio']
            );

            if (
                !$date ||
                $date->format('Y-m-d') !== $data['dateModificatio']
            ) {
                return $this->json([
                    'message' => 'Format de date invalide. Utilisez YYYY-MM-DD'
                ], 400);
            }

            $history = new SalaryHistory();

            $history->setAncienSalaire((float) $data['ancienSalaire']);
            $history->setNouveauSalaire((float) $data['nouveauSalaire']);
            $history->setDateModificatio($date);
            $history->setEmployee($employee);

            $em->persist($history);
            $em->flush();

            return $this->json([
                'message' => 'Historique de salaire ajouté avec succès',
                'salaryHistory' => $this->salaryHistoryToArray($history)
            ], 201);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de l\'ajout',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/{id}', name: 'api_salary_history_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        SalaryHistoryRepository $repository,
        EmployeeRepository $employeeRepository,
        EntityManagerInterface $em
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $history = $repository->find($id);

            if (!$history) {
                return $this->json([
                    'message' => 'Historique de salaire introuvable'
                ], 404);
            }

            $data = $request->toArray();

            if (array_key_exists('ancienSalaire', $data)) {
                if (!is_numeric($data['ancienSalaire'])) {
                    return $this->json([
                        'message' => 'Ancien salaire invalide'
                    ], 400);
                }

                $history->setAncienSalaire((float) $data['ancienSalaire']);
            }

            if (array_key_exists('nouveauSalaire', $data)) {
                if (!is_numeric($data['nouveauSalaire'])) {
                    return $this->json([
                        'message' => 'Nouveau salaire invalide'
                    ], 400);
                }

                $history->setNouveauSalaire((float) $data['nouveauSalaire']);
            }

            if (array_key_exists('dateModificatio', $data)) {
                $date = \DateTime::createFromFormat(
                    '!Y-m-d',
                    $data['dateModificatio']
                );

                if (
                    !$date ||
                    $date->format('Y-m-d') !== $data['dateModificatio']
                ) {
                    return $this->json([
                        'message' => 'Format de date invalide. Utilisez YYYY-MM-DD'
                    ], 400);
                }

                $history->setDateModificatio($date);
            }

            if (array_key_exists('employeeId', $data)) {
                $employee = $employeeRepository->find($data['employeeId']);

                if (!$employee) {
                    return $this->json([
                        'message' => 'Employee introuvable'
                    ], 404);
                }

                $history->setEmployee($employee);
            }

            $em->flush();

            return $this->json([
                'message' => 'Historique de salaire modifié avec succès',
                'salaryHistory' => $this->salaryHistoryToArray($history)
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/{id}', name: 'api_salary_history_delete', methods: ['DELETE'])]
    public function delete(
        int $id,
        SalaryHistoryRepository $repository,
        EntityManagerInterface $em
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $history = $repository->find($id);

        if (!$history) {
            return $this->json([
                'message' => 'Historique de salaire introuvable'
            ], 404);
        }

        $em->remove($history);
        $em->flush();

        return $this->json([
            'message' => 'Historique de salaire supprimé avec succès'
        ]);
    }

    private function salaryHistoryToArray(SalaryHistory $history): array
    {
        $employee = $history->getEmployee();

        return [
            'id' => $history->getId(),
            'ancienSalaire' => $history->getAncienSalaire(),
            'nouveauSalaire' => $history->getNouveauSalaire(),
            'dateModificatio' => $history->getDateModificatio()?->format('Y-m-d'),
            'employee' => $employee ? [
                'id' => $employee->getId(),
                'nom' => $employee->getNom(),
                'prenom' => $employee->getPrenom()
            ] : null
        ];
    }
}
