#!/usr/bin/env bash
# Ege_Uzun_CV.pdf repoda tutulmuyor; guncellemek icin bu betikle S3'e yukle.
# Dosyayi site/assets/Ege_Uzun_CV.pdf olarak koy (gitignore'da), sonra betigi calistir.
set -euo pipefail

BUCKET="${BUCKET:-ege2-cloud-resume-challenge}"
DISTRIBUTION_ID="${DISTRIBUTION_ID:-E2UHC7UO9TESXY}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CV="$ROOT/site/assets/Ege_Uzun_CV.pdf"

[ -f "$CV" ] || { echo "Bulunamadi: $CV" >&2; exit 1; }

echo "Uploading '$CV' to s3://$BUCKET/site/assets/Ege_Uzun_CV.pdf ..."
aws s3 cp "$CV" "s3://$BUCKET/site/assets/Ege_Uzun_CV.pdf" --content-type "application/pdf"

echo "Invalidating /assets/Ege_Uzun_CV.pdf on CloudFront $DISTRIBUTION_ID ..."
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/assets/Ege_Uzun_CV.pdf" \
  --query "Invalidation.Id" --output text
echo "Done."
