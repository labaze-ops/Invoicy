<?php

namespace App\Repository;

use App\Entity\InvoiceAnalytics;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class InvoiceAnalyticsRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, InvoiceAnalytics::class);
    }

    public function findByInvoice($invoiceId)
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.invoice = :invoiceId')
            ->setParameter('invoiceId', $invoiceId)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function findByUser($userId)
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.user = :userId')
            ->setParameter('userId', $userId)
            ->orderBy('a.created_at', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function findHighRiskInvoices($userId, $riskThreshold = 70)
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.user = :userId')
            ->andWhere('a.risk_score >= :threshold')
            ->setParameter('userId', $userId)
            ->setParameter('threshold', $riskThreshold)
            ->orderBy('a.risk_score', 'DESC')
            ->getQuery()
            ->getResult();
    }
}
