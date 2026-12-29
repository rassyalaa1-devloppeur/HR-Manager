<?php

namespace App\Controller\Api;

use App\Entity\Document;
use App\Repository\DocumentRepository;
use App\Repository\EmployeeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/document')]
class DocumentController extends AbstractController
{
    // Upload du fichier PDF
    private function uploadFile(UploadedFile $file): string
    {
        if (!$file->isValid()) {
            throw new \Exception('Fichier invalide');
        }

        if ($file->getMimeType() !== 'application/pdf') {
            throw new \Exception('Seuls les fichiers PDF sont autorisés');
        }

        $projectDir = $this->getParameter('kernel.project_dir');
        $uploadDir = $projectDir . '/public/uploads/documents';

        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $newFilename = bin2hex(random_bytes(16)) . '.pdf';

        $file->move($uploadDir, $newFilename);

        return 'uploads/documents/' . $newFilename;
    }

    // Conversion du document en JSON
    private function documentToArray(Document $document): array
    {
        $employee = $document->getEmployee();

        return [
            'id' => $document->getId(),
            'nomFichier' => $document->getNomFichier(),
            'cheminFichier' => $document->getCheminFichier(),
            'url' => '/' . $document->getCheminFichier(),
            'typeDocument' => $document->getTypeDocument(),
            'dateAjout' => $document->getDateAjout()?->format('Y-m-d'),

            'employee' => $employee ? [
                'id' => $employee->getId(),
                'nom' => $employee->getNom(),
                'prenom' => $employee->getPrenom()
            ] : null
        ];
    }

    // GET : afficher tous les documents
    #[Route('', methods: ['GET'])]
    public function index(
        DocumentRepository $repository
    ): JsonResponse {

        if ($this->isGranted('ROLE_ADMIN')) {
            $documents = $repository->findAll();
        } else {
            $employee = $this->getUser()?->getEmployee();

            if (!$employee) {
                return $this->json([]);
            }

            $documents = $repository->findBy([
                'employee' => $employee
            ]);
        }

        $data = array_map(
            fn($document) => $this->documentToArray($document),
            $documents
        );

        return $this->json($data);
    }

    // GET : afficher un document par ID
    #[Route('/{id}', methods: ['GET'])]
    public function show(
        int $id,
        DocumentRepository $repository
    ): JsonResponse {

        $document = $repository->find($id);

        if (!$document) {
            return $this->json([
                'message' => 'Document introuvable'
            ], 404);
        }

        if (!$this->isGranted('ROLE_ADMIN')) {
            $employee = $this->getUser()?->getEmployee();

            if (
                !$employee ||
                $document->getEmployee()?->getId() !== $employee->getId()
            ) {
                return $this->json([
                    'message' => 'Accès refusé'
                ], 403);
            }
        }

        return $this->json(
            $this->documentToArray($document)
        );
    }

    // POST : ajouter un document PDF
    #[Route('', methods: ['POST'])]
    public function store(
        Request $request,
        EmployeeRepository $employeeRepository,
        EntityManagerInterface $em
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            // Récupérer les champs form-data
            $typeDocument = $request->request->get('typeDocument');
            $employeeId = $request->request->get('employeeId');

            // Récupérer le fichier
            $file = $request->files->get('fichier');

            // Vérifier les champs manquants
            $missingFields = [];

            if (!$file) {
                $missingFields[] = 'fichier';
            }

            if (!$typeDocument || trim((string) $typeDocument) === '') {
                $missingFields[] = 'typeDocument';
            }

            if (!$employeeId) {
                $missingFields[] = 'employeeId';
            }

            if (!empty($missingFields)) {
                return $this->json([
                    'message' => 'Veuillez remplir tous les champs et ajouter un fichier PDF',
                    'champsManquants' => $missingFields
                ], 400);
            }

            // Vérifier le type du fichier
            if (!$file instanceof UploadedFile) {
                return $this->json([
                    'message' => 'Fichier invalide'
                ], 400);
            }

            // Vérifier l'employé
            $employee = $employeeRepository->find($employeeId);

            if (!$employee) {
                return $this->json([
                    'message' => 'Employé introuvable'
                ], 404);
            }

            // Enregistrer le fichier
            $chemin = $this->uploadFile($file);

            // Créer le document
            $document = new Document();

            $document->setNomFichier(
                $file->getClientOriginalName()
            );

            $document->setCheminFichier($chemin);
            $document->setTypeDocument(trim((string) $typeDocument));
            $document->setDateAjout(new \DateTime());
            $document->setEmployee($employee);

            $em->persist($document);
            $em->flush();

            return $this->json([
                'message' => 'Document ajouté avec succès',
                'document' => $this->documentToArray($document)
            ], 201);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => "Erreur lors de l'ajout du document",
                'error' => $e->getMessage()
            ], 400);
        }
    }

    // PUT : modifier un document
    #[Route('/{id}', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        DocumentRepository $repository,
        EmployeeRepository $employeeRepository,
        EntityManagerInterface $em
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        try {
            $document = $repository->find($id);

            if (!$document) {
                return $this->json([
                    'message' => 'Document introuvable'
                ], 404);
            }

            // Récupérer les données JSON ou form-data
            if ($request->getContentTypeFormat() === 'json') {
                $data = $request->toArray();
            } else {
                $data = $request->request->all();
            }

            // Modifier le type du document
            if (isset($data['typeDocument'])) {
                $document->setTypeDocument(
                    $data['typeDocument']
                );
            }

            // Modifier l'employé associé
            if (isset($data['employeeId'])) {
                $employee = $employeeRepository->find(
                    $data['employeeId']
                );

                if (!$employee) {
                    return $this->json([
                        'message' => 'Employé introuvable'
                    ], 404);
                }

                $document->setEmployee($employee);
            }

            // Remplacer le fichier si un nouveau fichier est envoyé
            $file = $request->files->get('fichier');

            if ($file instanceof UploadedFile) {
                $oldPath = $this->getParameter('kernel.project_dir')
                    . '/public/' . $document->getCheminFichier();

                $newPath = $this->uploadFile($file);

                $document->setNomFichier(
                    $file->getClientOriginalName()
                );

                $document->setCheminFichier($newPath);

                if (file_exists($oldPath)) {
                    unlink($oldPath);
                }
            }

            $em->flush();

            return $this->json([
                'message' => 'Document modifié avec succès',
                'document' => $this->documentToArray($document)
            ]);

        } catch (\Throwable $e) {
            return $this->json([
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage()
            ], 400);
        }
    }

    // DELETE : supprimer un document
    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(
        int $id,
        DocumentRepository $repository,
        EntityManagerInterface $em
    ): JsonResponse {

        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $document = $repository->find($id);

        if (!$document) {
            return $this->json([
                'message' => 'Document introuvable'
            ], 404);
        }

        $filePath = $this->getParameter('kernel.project_dir')
            . '/public/' . $document->getCheminFichier();

        if (file_exists($filePath)) {
            unlink($filePath);
        }

        $em->remove($document);
        $em->flush();

        return $this->json([
            'message' => 'Document supprimé avec succès'
        ]);
    }
}
