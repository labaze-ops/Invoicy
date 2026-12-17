<?php

namespace App\Tests\Service;

use App\Service\PasswordChecker;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use PHPUnit\Framework\TestCase;

final class PasswordCheckerTest extends TestCase
{
    public function testChecksBannedPasswordByValue(): void
    {
        $cache = new ArrayAdapter();
        $item = $cache->getItem('banned_passwords');
        $item->set(['password-that-is-banned']);
        $cache->save($item);

        $checker = new PasswordChecker($cache);

        self::assertTrue($checker->isPasswordBanned('password-that-is-banned'));
        self::assertFalse($checker->isPasswordBanned('another-password'));
    }
}
