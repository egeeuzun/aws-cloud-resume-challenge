#!/usr/bin/env bash
# Ege_Uzun_CV.pdf repoda tutulmuyor; guncellemek icin bu betikle S3'e yukle.
# Yerel dosya yoksa, S3'teki eski cv.pdf sunucu tarafinda yeni isme kopyalanir.
set -euo pipefail

BUCKET="${BUCKET:-ege2-cloud-resume-challenge}"
DISTRIBUTION_ID="${DISTRIBUTION_ID:-E2UHC7UO9TESXY}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CV="$ROOT/site/assets/Ege_Uzun_CV.pdf"
NEW="s3://$BUCKET/site/assets/Ege_Uzun_CV.pdf"
OLD="s3://$BUCKET/site/assets/cv.pdf"

if [ -f "$CV" ]; then
  echo "Uploading '$CV' to $NEW ..."
  aws s3 cp "$CV" "$NEW" --content-type "application/pdf"
else
  echo "Local file not found; copying $OLD -> $NEW ..."
  aws s3 cp "$OLD" "$NEW" --content-type "application/pdf"
fi

echo "Invalidating /assets/Ege_Uzun_CV.pdf on CloudFront $DISTRIBUTION_ID ..."
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/assets/Ege_Uzun_CV.pdf" \
  --query "Invalidation.Id" --output text
echo "Done."
