<?php

namespace App\Controller\Api;

use App\Entity\User;
use App\Repository\EmployeeRepository;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

final class UserController extends AbstractController
{
    #[Route('/api/user/employee-account', name: 'api_user_employee_account', methods: ['POST'])]
    public function createEmployeeAccount(
        Request $request,
        EmployeeRepository $employeeRepository,
        UserRepository $userRepository,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $data = $request->toArray();

            if (
                empty($data['email']) ||
                empty($data['password']) ||
                empty($data['employeeId'])
            ) {
                return $this->json([
                    'message' => 'Email, password et employeeId sont obligatoires'
                ], 400);
            }

            if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
                return $this->json([
                    'message' => 'Email invalide'
                ], 400);
            }

            if (strlen($data['password']) < 8) {
                return $this->json([
                    'message' => 'Le mot de passe doit contenir au moins 8 caractères'
                ], 400);
            }

            $existingUser = $userRepository->findOneBy([
                'email' => $data['email']
            ]);

            if ($existingUser) {
                return $this->json([
                    'message' => 'Cet email existe déjà'
                ], 409);
            }

            $employee = $employeeRepository->find($data['employeeId']);

            if (!$employee) {
                return $this->json([
                    'message' => 'Employee introuvable'
                ], 404);
            }

            if ($employee->getUser() !== null) {
                return $this->json([
                    'message' => 'Cet employé possède déjà un compte'
                ], 409);
            }

            $user = new User();

            $user->setEmail($data['email']);
            $user->setRoles(['ROLE_EMPLOYEE']);
            $user->setMustChangePassword(true);

            $hashedPassword = $passwordHasher->hashPassword(
                $user,
                $data['password']
            );

            $user->setPassword($hashedPassword);
            $user->setEmployee($employee);

            $entityManager->persist($user);
            $entityManager->flush();

            return $this->json([
                'message' => 'Compte employé créé avec succès',
                'user' => [
                    'id' => $user->getId(),
                    'email' => $user->getEmail(),
                    'roles' => $user->getRoles(),
                    'mustChangePassword' => $user->mustChangePassword()
                ],
                'employee' => [
                    'id' => $employee->getId(),
                    'nom' => $employee->getNom(),
                    'prenom' => $employee->getPrenom()
                ]
            ], 201);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de la création du compte',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    #[Route('/api/user/me', name: 'api_user_me', methods: ['GET'])]
    public function me(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json([
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        return $this->json([
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'roles' => $user->getRoles(),
            'mustChangePassword' => $user->mustChangePassword()
        ]);
    }

    #[Route('/api/user/change-password', name: 'api_user_change_password', methods: ['POST'])]
    public function changePassword(
        Request $request,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json([
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        try {
            $data = $request->toArray();

            $currentPassword = $data['currentPassword'] ?? '';
            $newPassword = $data['newPassword'] ?? '';
            $confirmPassword = $data['confirmPassword'] ?? '';

            if (
                !is_string($currentPassword) ||
                !is_string($newPassword) ||
                !is_string($confirmPassword) ||
                $currentPassword === '' ||
                $newPassword === '' ||
                $confirmPassword === ''
            ) {
                return $this->json([
                    'message' => 'Tous les champs sont obligatoires'
                ], 400);
            }

            if (!$passwordHasher->isPasswordValid($user, $currentPassword)) {
                return $this->json([
                    'message' => 'Ancien mot de passe incorrect'
                ], 400);
            }

            if (strlen($newPassword) < 8) {
                return $this->json([
                    'message' => 'Le nouveau mot de passe doit contenir au moins 8 caractères'
                ], 400);
            }

            if ($newPassword !== $confirmPassword) {
                return $this->json([
                    'message' => 'Les nouveaux mots de passe ne correspondent pas'
                ], 400);
            }

            if ($passwordHasher->isPasswordValid($user, $newPassword)) {
                return $this->json([
                    'message' => 'Le nouveau mot de passe doit être différent de l’ancien'
                ], 400);
            }

            $hashedPassword = $passwordHasher->hashPassword(
                $user,
                $newPassword
            );

            $user->setPassword($hashedPassword);
            $user->setMustChangePassword(false);

            $entityManager->flush();

            return $this->json([
                'message' => 'Mot de passe modifié avec succès',
                'mustChangePassword' => false
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors du changement du mot de passe'
            ], 400);
        }
    }
}
