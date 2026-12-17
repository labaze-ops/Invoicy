<?php

namespace App\Tests\Security;

use App\Entity\Invoices;
use App\Entity\User;
use App\Security\Voter\InvoicesVoter;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;
use Symfony\Component\Security\Core\Authorization\Voter\VoterInterface;

final class InvoicesVoterTest extends TestCase
{
    public function testUserCanOnlyViewTheirOwnInvoices(): void
    {
        $owner = (new User())->setEmail('owner@example.com')->setRoles(['ROLE_USER']);
        $otherUser = (new User())->setEmail('other@example.com')->setRoles(['ROLE_USER']);
        $invoice = (new Invoices())->setUser($owner);
        $token = new UsernamePasswordToken($otherUser, 'main', $otherUser->getRoles());

        self::assertSame(
            VoterInterface::ACCESS_DENIED,
            (new InvoicesVoter())->vote($token, $invoice, [InvoicesVoter::VIEW]),
        );
    }

    public function testAdministratorCanViewAnyInvoice(): void
    {
        $owner = (new User())->setEmail('owner@example.com')->setRoles(['ROLE_USER']);
        $admin = (new User())->setEmail('admin@example.com')->setRoles(['ROLE_ADMIN']);
        $invoice = (new Invoices())->setUser($owner);
        $token = new UsernamePasswordToken($admin, 'main', $admin->getRoles());

        self::assertSame(
            VoterInterface::ACCESS_GRANTED,
            (new InvoicesVoter())->vote($token, $invoice, [InvoicesVoter::VIEW]),
        );
    }
}
