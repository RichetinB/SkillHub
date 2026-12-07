
#!/bin/bash

set -euo pipefail

aws configure set default.s3.addressing_style path

s3() {
    aws --endpoint-url "$S3_ENDPOINT" --no-cli-pager s3api "$@"
}

echo "Checking bucket: $S3_BUCKET"

if s3 head-bucket --bucket "$S3_BUCKET" 2>/dev/null; then
    echo "Bucket already exists."
else
    echo "Creating bucket: $S3_BUCKET"
    s3 create-bucket --bucket "$S3_BUCKET"
fi

s3 head-bucket --bucket "$S3_BUCKET"

echo "Object storage initialization completed."
