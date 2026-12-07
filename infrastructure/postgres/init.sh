#!/bin/bash

set -euo pipefail

psql \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  --set ON_ERROR_STOP=1 \
  --set api_user="$API_DB_USER" \
  --set api_password="$API_DB_PASSWORD" \
  --set api_db="$API_DB_NAME" \
  --set resource_user="$RESOURCE_DB_USER" \
  --set resource_password="$RESOURCE_DB_PASSWORD" \
  --set resource_db="$RESOURCE_DB_NAME" <<'SQL'

CREATE ROLE :"api_user"
    WITH LOGIN PASSWORD :'api_password';

CREATE DATABASE :"api_db"
    OWNER :"api_user";

REVOKE ALL ON DATABASE :"api_db" FROM PUBLIC;

CREATE ROLE :"resource_user"
    WITH LOGIN PASSWORD :'resource_password';

CREATE DATABASE :"resource_db"
    OWNER :"resource_user";

REVOKE ALL ON DATABASE :"resource_db" FROM PUBLIC;

SQL