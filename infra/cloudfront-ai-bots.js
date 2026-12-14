// CloudFront Function (viewer-request, cloudfront-js-2.0) - egeuzun.me-block-ai-bots
// AI egitim tarayicilari robots.txt disinda hicbir seye erisemez.
// CV'ye (/assets/*.pdf) yalnizca gercek tarayicilar, arama motorlari ve link onizleme botlari erisebilir;
// AI asistanlari, betik/HTTP kutuphaneleri, headless tarayicilar ve genel crawler'lar 403 alir.
// robots.txt ile ayni listeyi tutar; birini degistirirsen digerini de guncelle.
// Not: UA tabanli engel, UA'sini tarayici gibi gosteren istemciyi durdurmaz; durustce kendini tanitanlari durdurur.

var TRAINING = /gptbot|claudebot|anthropic-ai|ccbot|bytespider|meta-externalagent|facebookbot|amazonbot|cohere-ai|cohere-training|diffbot|omgili|webzio|ai2bot|timpibot|pangubot|deepseekbot|qwenbot|kimibot|googleother|imagesiftbot|reflectionbot/;

// CV'ye izin verilen botlar: arama motorlari (robots.txt'de Allow: /) ve CV linki paylasildiginda onizleme cekenler.
var CV_ALLOWED_BOTS = /googlebot|bingbot|applebot|duckduckbot|yandexbot|linkedinbot|slackbot|twitterbot|whatsapp|telegrambot|discordbot|skypeuripreview|facebookexternalhit/;

var CV_BLOCKED = new RegExp([
    // AI arama/asistan botlari
    'oai-searchbot', 'chatgpt-user', 'claude-searchbot', 'claude-user', 'perplexity', 'meta-externalfetcher',
    'duckassistbot', 'mistralai-user', 'youbot',
    // CV'yi en cok ceken kaziyicinin sabit UA'si (gercek bir iPhone degil)
    'iphone os 13_2_3',
    // Python
    'python', 'aiohttp', 'httpx', 'scrapy', 'mechanize', 'pycurl',
    // Komut satiri araclari
    'wget', 'curl', 'httpie', 'aria2', 'powershell', 'postmanruntime', 'insomnia',
    // Diger dillerin HTTP kutuphaneleri
    'go-http-client', 'colly', 'java/', 'okhttp', 'apache-httpclient', 'jakarta', 'node-fetch', 'undici', 'axios',
    'got \\(', 'libwww-perl', 'lwp::', 'ruby', 'faraday', 'guzzlehttp', 'php/', 'reqwest', 'rest-client', 'dart:io',
    // Headless/otomasyon tarayicilari
    'headless', 'phantomjs', 'puppeteer', 'playwright', 'selenium',
    // Site indirme/arsivleme araclari ve genel crawler'lar
    'httrack', 'webcopier', 'heritrix', 'nutch', 'archive.org_bot', 'ia_archiver',
    'bot', 'crawl', 'spider', 'scrap', 'slurp'
].join('|'));

var CV_PATH = /^\/assets\/.+\.pdf$/i;

function forbidden() {
    return {
        statusCode: 403,
        statusDescription: 'Forbidden',
        headers: { 'cache-control': { value: 'no-store' } }
    };
}

function handler(event) {
    var request = event.request;
    if (request.uri === '/robots.txt') {
        return request;
    }

    var header = request.headers['user-agent'];
    var ua = header ? header.value.toLowerCase() : '';

    if (TRAINING.test(ua)) {
        return forbidden();
    }

    // CV'nin adi degisse de koruma kalksin diye /assets/ altindaki tum PDF'ler (eski /assets/cv.pdf dahil).
    if (CV_PATH.test(request.uri)) {
        // UA'siz istek tarayicidan gelmez.
        if (ua === '' || (CV_BLOCKED.test(ua) && !CV_ALLOWED_BOTS.test(ua))) {
            return forbidden();
        }
    }

    return request;
}
