<?php

namespace App\Controller\Api;

use App\Entity\Contract;
use App\Entity\User;
use App\Repository\ContractRepository;
use App\Repository\EmployeeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

final class ContractController extends AbstractController
{
    #[Route('/api/contract', name: 'api_contract_index', methods: ['GET'])]
    public function index(ContractRepository $repository): JsonResponse
    {
        if ($this->isGranted('ROLE_ADMIN')) {
            $contracts = $repository->findAll();
        } else {
            $user = $this->getUser();

            if (!$user instanceof User || !$user->getEmployee()) {
                return $this->json([]);
            }

            $contracts = $repository->findBy([
                'employee' => $user->getEmployee()
            ]);
        }

        return $this->json(array_map(
            fn(Contract $contract) => $this->contractToArray($contract),
            $contracts
        ));
    }

    #[Route('/api/contract/{id}', name: 'api_contract_show', methods: ['GET'])]
    public function show(int $id, ContractRepository $repository): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $contract = $repository->find($id);

        if (!$contract) {
            return $this->json([
                'message' => 'Contract introuvable'
            ], 404);
        }

        return $this->json($this->contractToArray($contract));
    }

    #[Route('/api/contract', name: 'api_contract_create', methods: ['POST'])]
    public function create(
        Request $request,
        EmployeeRepository $employeeRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $data = $request->toArray();

            $required = ['typeContrat', 'dateDebut', 'employeeId'];

            foreach ($required as $field) {
                if (!isset($data[$field]) || $data[$field] === '') {
                    return $this->json([
                        'message' => "Le champ $field est obligatoire"
                    ], 400);
                }
            }

            if (!in_array($data['typeContrat'], ['CDI', 'CDD'], true)) {
                return $this->json([
                    'message' => 'Le type de contrat doit être CDI ou CDD'
                ], 400);
            }

            $employee = $employeeRepository->find($data['employeeId']);

            if (!$employee) {
                return $this->json([
                    'message' => 'Employee introuvable'
                ], 404);
            }

            $dateDebut = new \DateTime($data['dateDebut']);

            $dateFin = !empty($data['dateFin'])
                ? new \DateTime($data['dateFin'])
                : null;

            if ($dateFin !== null && $dateFin < $dateDebut) {
                return $this->json([
                    'message' => 'La date de fin doit être après la date de début'
                ], 400);
            }

            $contract = new Contract();

            $contract->setTypeContrat($data['typeContrat']);
            $contract->setDateDebut($dateDebut);
            $contract->setDateFin($dateFin);
            $contract->setEmployee($employee);

            $entityManager->persist($contract);
            $entityManager->flush();

            return $this->json([
                'message' => 'Contract ajouté avec succès',
                'contract' => $this->contractToArray($contract)
            ], 201);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de l\'ajout du contract',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/contract/{id}', name: 'api_contract_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        ContractRepository $repository,
        EmployeeRepository $employeeRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $contract = $repository->find($id);

        if (!$contract) {
            return $this->json([
                'message' => 'Contract introuvable'
            ], 404);
        }

        try {
            $data = $request->toArray();

            if (isset($data['typeContrat'])) {
                if (!in_array($data['typeContrat'], ['CDI', 'CDD'], true)) {
                    return $this->json([
                        'message' => 'Le type de contrat doit être CDI ou CDD'
                    ], 400);
                }

                $contract->setTypeContrat($data['typeContrat']);
            }

            if (isset($data['dateDebut'])) {
                $contract->setDateDebut(new \DateTime($data['dateDebut']));
            }

            if (array_key_exists('dateFin', $data)) {
                $dateFin = !empty($data['dateFin'])
                    ? new \DateTime($data['dateFin'])
                    : null;

                $contract->setDateFin($dateFin);
            }

            if (isset($data['employeeId'])) {
                $employee = $employeeRepository->find($data['employeeId']);

                if (!$employee) {
                    return $this->json([
                        'message' => 'Employee introuvable'
                    ], 404);
                }

                $contract->setEmployee($employee);
            }

            if (
                $contract->getDateFin() !== null &&
                $contract->getDateFin() < $contract->getDateDebut()
            ) {
                return $this->json([
                    'message' => 'La date de fin doit être après la date de début'
                ], 400);
            }

            $entityManager->flush();

            return $this->json([
                'message' => 'Contract modifié avec succès',
                'contract' => $this->contractToArray($contract)
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/contract/{id}', name: 'api_contract_delete', methods: ['DELETE'])]
    public function delete(
        int $id,
        ContractRepository $repository,
        EntityManagerInterface $entityManager
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $contract = $repository->find($id);

        if (!$contract) {
            return $this->json([
                'message' => 'Contract introuvable'
            ], 404);
        }

        $entityManager->remove($contract);
        $entityManager->flush();

        return $this->json([
            'message' => 'Contract supprimé avec succès'
        ]);
    }

    private function contractToArray(Contract $contract): array
    {
        $employee = $contract->getEmployee();

        return [
            'id' => $contract->getId(),
            'typeContrat' => $contract->getTypeContrat(),
            'dateDebut' => $contract->getDateDebut()?->format('Y-m-d'),
            'dateFin' => $contract->getDateFin()?->format('Y-m-d'),
            'employee' => $employee ? [
                'id' => $employee->getId(),
                'nom' => $employee->getNom(),
                'prenom' => $employee->getPrenom()
            ] : null
        ];
    }
}
