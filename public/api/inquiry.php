<?php

declare(strict_types=1);

header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

function finish(string $locale, string $result): void
{
    $paths = [
        'sl' => '/?inquiry=' . $result . '#povprasevanje',
        'en' => '/en/?inquiry=' . $result . '#inquiry',
        'hr' => '/hr/?inquiry=' . $result . '#upit',
    ];
    header('Location: ' . ($paths[$locale] ?? $paths['sl']), true, 303);
    exit;
}

function field(string $name, int $maxLength): string
{
    $value = trim((string) ($_POST[$name] ?? ''));
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    return function_exists('mb_substr')
        ? mb_substr($value, 0, $maxLength, 'UTF-8')
        : substr($value, 0, $maxLength);
}

function textLength(string $value): int
{
    return function_exists('mb_strlen')
        ? mb_strlen($value, 'UTF-8')
        : strlen($value);
}

$locale = (string) ($_POST['locale'] ?? 'sl');
if (!in_array($locale, ['sl', 'en', 'hr'], true)) {
    $locale = 'sl';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    finish($locale, 'error');
}

// Honeypot fields are invisible to people but commonly filled by spambots.
if (field('website', 200) !== '') {
    finish($locale, 'success');
}

$name = field('name', 100);
$company = field('company', 120);
$email = field('email', 160);
$phone = field('phone', 40);
$message = field('message', 5000);
$privacyAccepted = ($_POST['privacy'] ?? '') === 'accepted';

if (
    textLength($name) < 2
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || textLength($message) < 10
    || !$privacyAccepted
) {
    finish($locale, 'error');
}

$labels = [
    'sl' => 'Novo povpraševanje s spletne strani',
    'en' => 'New website enquiry',
    'hr' => 'Novi upit s web-stranice',
];
$subjectText = $labels[$locale];
$subject = '=?UTF-8?B?' . base64_encode($subjectText) . '?=';
$body = implode("\n", [
    $subjectText,
    str_repeat('-', 48),
    'Ime / Name: ' . $name,
    'Podjetje / Company: ' . ($company !== '' ? $company : '-'),
    'E-pošta / Email: ' . $email,
    'Telefon / Phone: ' . ($phone !== '' ? $phone : '-'),
    'Jezik / Language: ' . strtoupper($locale),
    '',
    'Sporočilo / Message:',
    $message,
]);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: DO-RAL spletna stran <spletna-stran@doral.si>',
    'Reply-To: ' . $email,
];

$sent = function_exists('mail')
    && @mail('info@doral.si', $subject, $body, implode("\r\n", $headers));
finish($locale, $sent ? 'success' : 'error');

