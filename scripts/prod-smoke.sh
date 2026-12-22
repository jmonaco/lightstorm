#!/usr/bin/env bash
# Production HTTP smoke checks for https://lightstorm.app/
# Run locally or from .github/workflows/prod-smoke.yml (ubuntu-latest, curl only).
set -euo pipefail

BASE="https://lightstorm.app"
WWW="https://www.lightstorm.app"
CURL=(curl -fsS --connect-timeout 15 --max-time 60)

fail() {
    echo "FAIL: $*" >&2
    exit 1
}

assert_http_code() {
    local url="$1"
    local expected="$2"
    local actual
    actual=$("${CURL[@]}" -o /dev/null -w "%{http_code}" -I "$url") || fail "request failed: $url"
    if [[ "$actual" != "$expected" ]]; then
        fail "$url expected HTTP $expected, got $actual"
    fi
}

assert_header_contains() {
    local url="$1"
    local header_pattern="$2"
    local headers
    headers=$("${CURL[@]}" -sSI "$url") || fail "HEAD failed: $url"
    if ! echo "$headers" | grep -qiE "$header_pattern"; then
        fail "$url: response headers did not match /$header_pattern/"
    fi
}

assert_body_contains() {
    local url="$1"
    local pattern="$2"
    local body
    body=$("${CURL[@]}" "$url") || fail "GET failed: $url"
    if ! echo "$body" | grep -qE "$pattern"; then
        fail "$url: body did not match /$pattern/"
    fi
}

assert_body_not_contains() {
    local url="$1"
    local pattern="$2"
    local body
    body=$("${CURL[@]}" "$url") || fail "GET failed: $url"
    if echo "$body" | grep -qE "$pattern"; then
        fail "$url: body must not match /$pattern/ (likely SPA fallback or wrong object)"
    fi
}

echo "== Homepage =="
assert_http_code "${BASE}/" "200"
assert_body_contains "${BASE}/" '<title>Lightstorm</title>'
assert_header_contains "${BASE}/" '^(via:|x-cache:|x-amz-cf-id:)'

echo "== www → apex redirect =="
www_headers=$("${CURL[@]}" -sSI "$WWW/") || fail "HEAD failed: $WWW/"
echo "$www_headers" | grep -qi '^HTTP/.* 301 ' || fail "$WWW/ expected HTTP 301"
location=$(echo "$www_headers" | grep -i '^location:' | tr -d '\r' | head -1)
if ! echo "$location" | grep -qiE '^location: https://lightstorm\.app/'; then
    fail "$WWW/ expected Location: https://lightstorm.app/, got: $location"
fi

echo "== ads.txt =="
ads_headers=$("${CURL[@]}" -sSI "${BASE}/ads.txt") || fail "HEAD failed: ${BASE}/ads.txt"
echo "$ads_headers" | grep -qi 'content-type: .*text/plain' || fail "${BASE}/ads.txt expected text/plain Content-Type"
ads_body=$("${CURL[@]}" "${BASE}/ads.txt") || fail "GET failed: ${BASE}/ads.txt"
echo "$ads_body" | grep -q 'google.com' || fail "${BASE}/ads.txt missing google.com line"
echo "$ads_body" | grep -q 'pub-6893560521705321' || fail "${BASE}/ads.txt missing publisher id"

echo "== Static overlay pages (not SPA shell) =="
# Workbench index includes id="operations"; ads line must not appear on legal HTML.
SPA_MARKERS='id="operations"|Cyber Swiss Army Knife'
ADS_LINE='google\.com, pub-6893560521705321'

static_paths=(
    robots.txt
    sitemap.xml
    privacy.html
    about.html
    contact.html
    terms.html
)
for path in "${static_paths[@]}"; do
    assert_http_code "${BASE}/${path}" "200"
    assert_body_not_contains "${BASE}/${path}" "$SPA_MARKERS"
    assert_body_not_contains "${BASE}/${path}" "$ADS_LINE"
done

echo "== privacy.html content =="
assert_body_contains "${BASE}/privacy.html" '(Privacy|privacy)'

echo "== Google Search Console verification =="
assert_http_code "${BASE}/googlee051f0999951d09e.html" "200"
assert_body_contains "${BASE}/googlee051f0999951d09e.html" 'google-site-verification'

echo "OK: all production smoke checks passed."