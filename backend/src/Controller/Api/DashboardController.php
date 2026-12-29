<?php

namespace App\Controller\Api;

use App\Repository\EmployeeRepository;
use App\Repository\DepartmentRepository;
use App\Repository\ContractRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/dashboard')]
class DashboardController extends AbstractController
{
    #[Route('', methods: ['GET'])]
    public function index(
        EmployeeRepository $employeeRepository,
        DepartmentRepository $departmentRepository,
        ContractRepository $contractRepository
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $employees = $employeeRepository->findAll();
        $departments = $departmentRepository->findAll();
        $contracts = $contractRepository->findAll();

        $employees = array_filter(
            $employees,
            fn($employee) => !$employee->isArchive()
        );

        $totalEmployees = count($employees);
        $totalSalary = 0;

        $salaryByDepartment = [];
        $employeesByDepartment = [];
        $salaryByPost = [];

        foreach ($employees as $employee) {

            $salary = $employee->getSalaire() ?? 0;
            $totalSalary += $salary;

            $department = $employee->getDepartment();

            $departmentName = $department
                ? $department->getNomService()
                : 'Sans département';

            if (!isset($salaryByDepartment[$departmentName])) {
                $salaryByDepartment[$departmentName] = 0;
                $employeesByDepartment[$departmentName] = 0;
            }

            $salaryByDepartment[$departmentName] += $salary;
            $employeesByDepartment[$departmentName]++;

            $post = $employee->getTypePoste() ?? 'Non défini';

            if (!isset($salaryByPost[$post])) {
                $salaryByPost[$post] = 0;
            }

            $salaryByPost[$post] += $salary;
        }

        $departmentStatistics = [];

        foreach ($departments as $department) {

            $name = $department->getNomService();

            $departmentStatistics[] = [
                'department' => $name,
                'nombreEmployes' => $employeesByDepartment[$name] ?? 0,
                'masseSalariale' => $salaryByDepartment[$name] ?? 0
            ];
        }

        if (isset($employeesByDepartment['Sans département'])) {
            $departmentStatistics[] = [
                'department' => 'Sans département',
                'nombreEmployes' => $employeesByDepartment['Sans département'],
                'masseSalariale' => $salaryByDepartment['Sans département']
            ];
        }

        $now = new \DateTime();
        $date30DaysAgo = (clone $now)->modify('-30 days');
        $date30DaysLater = (clone $now)->modify('+30 days');

        // Recrutements récents : embauches effectuées
        // durant les 30 derniers jours
        $recentEmployees = [];

        foreach ($employees as $employee) {

            $dateEmbauche = $employee->getDateEmbauche();

            if (
                $dateEmbauche &&
                $dateEmbauche >= $date30DaysAgo &&
                $dateEmbauche <= $now
            ) {
                $recentEmployees[] = [
                    'id' => $employee->getId(),
                    'nom' => $employee->getNom(),
                    'prenom' => $employee->getPrenom(),
                    'dateEmbauche' => $dateEmbauche->format('Y-m-d'),
                    'typePoste' => $employee->getTypePoste()
                ];
            }
        }

        // Recrutements à venir : dates prévues dans les 30 prochains jours
        $upcomingRecruitments = [];

        $today = new \DateTimeImmutable('today');
        $limitDate = $today->modify('+30 days');

        foreach ($employees as $employee) {

            $plannedDate = $employee->getDateRecrutementPrevue();

            if (!$plannedDate) {
                continue;
            }

            $plannedDate = \DateTimeImmutable::createFromMutable($plannedDate);

            if ($plannedDate >= $today && $plannedDate <= $limitDate) {

                $upcomingRecruitments[] = [
                    'id' => $employee->getId(),
                    'nom' => $employee->getNom(),
                    'prenom' => $employee->getPrenom(),
                    'typePoste' => $employee->getTypePoste(),
                    'dateRecrutementPrevue' => $plannedDate->format('Y-m-d'),
                    'joursRestants' => (int) $today->diff($plannedDate)->days
                ];
            }
        }

        usort(
            $upcomingRecruitments,
            fn($a, $b) => strcmp(
                $a['dateRecrutementPrevue'],
                $b['dateRecrutementPrevue']
            )
        );

        // Contrats proches de leur expiration
        $expiringContracts = [];

        foreach ($contracts as $contract) {

            $dateFin = $contract->getDateFin();

            if (
                $dateFin &&
                $dateFin >= $now &&
                $dateFin <= $date30DaysLater
            ) {
                $employee = $contract->getEmployee();

                $expiringContracts[] = [
                    'id' => $contract->getId(),
                    'typeContrat' => $contract->getTypeContrat(),
                    'dateFin' => $dateFin->format('Y-m-d'),
                    'employee' => $employee ? [
                        'id' => $employee->getId(),
                        'nom' => $employee->getNom(),
                        'prenom' => $employee->getPrenom()
                    ] : null
                ];
            }
        }

        return $this->json([
            'totalEmployes' => $totalEmployees,
            'masseSalarialeTotale' => $totalSalary,
            'employesParDepartement' => $departmentStatistics,
            'masseSalarialeParPoste' => $salaryByPost,
            'recrutementsRecents' => $recentEmployees,
            'recrutementsProchains' => $upcomingRecruitments,
            'contratsProchesExpiration' => $expiringContracts
        ]);
    }
}
