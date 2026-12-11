<?php
declare(strict_types=1);
$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) { http_response_code(503); exit('Configurare lipsă. Citiți README.'); }
$CONFIG = require $configFile;
if (!is_array($CONFIG)) { http_response_code(503); exit('Configurare invalidă.'); }
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: SAMEORIGIN');
header('Cache-Control: no-store');
function e(string $s): string {return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');}
function readJson(string $name): array {
    $path=__DIR__.'/data/'.$name.'.json';
    $f=fopen($path,'c+'); if (!$f) throw new RuntimeException('Nu poate fi citit fișierul.');
    try { if(!flock($f, LOCK_SH)) throw new RuntimeException('Blocare imposibilă.'); rewind($f); $s=stream_get_contents($f); $d=json_decode($s ?: '[]', true, 512, JSON_THROW_ON_ERROR); return is_array($d)?$d:[]; }
    finally {flock($f,LOCK_UN); fclose($f);}
}
function updateJson(string $name, callable $fn): mixed {
    $path=__DIR__.'/data/'.$name.'.json'; $f=fopen($path,'c+'); if (!$f) throw new RuntimeException('Fișierul nu poate fi deschis.');
    try {
        if(!flock($f, LOCK_EX)) throw new RuntimeException('Blocare imposibilă.');
        rewind($f); $s=stream_get_contents($f); $d=json_decode($s ?: '[]',true,512,JSON_THROW_ON_ERROR);
        if(!is_array($d)) throw new RuntimeException('Date JSON invalide.');
        [$new,$result]=$fn($d);
        if($new!==null) { $encoded=json_encode($new,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR); rewind($f); if(fwrite($f,$encoded) !== strlen($encoded)) throw new RuntimeException('Scriere incompletă.'); ftruncate($f,strlen($encoded)); fflush($f); }
        return $result;
    } finally {flock($f,LOCK_UN);fclose($f);}
}
function norm(string $s): string { $s=trim(preg_replace('/\s+/u',' ',$s)??$s); return mb_strtolower($s,'UTF-8'); }
function topicKey(array $r): string {return norm($r['os']).'|'.norm($r['version']).'|'.norm($r['edition']);}
function csrf(): string {if(empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(24)); return $_SESSION['csrf'];}
function csrfCheck(): void {if(!hash_equals(csrf(),(string)($_POST['csrf']??''))) {http_response_code(403); exit('Token CSRF invalid.');}}
function jsonOut(array $data,int $status=200): never { http_response_code($status); header('Content-Type: application/json; charset=utf-8'); echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR); exit; }
function sessionStart(): void {session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','samesite'=>'Lax']); session_start();}
