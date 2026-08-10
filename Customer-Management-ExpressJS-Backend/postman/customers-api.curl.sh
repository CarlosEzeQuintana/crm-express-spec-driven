#!/usr/bin/env bash
# Curls equivalentes a la colección Postman (Customers API).
# Uso: ./customers-api.curl.sh
# Vars opcionales: BASE_URL, CUSTOMER_ID

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
CUSTOMER_ID="${CUSTOMER_ID:-1}"

json() {
  if command -v jq >/dev/null 2>&1; then
    jq .
  else
    cat
  fi
}

echo "== List customers =="
curl -sS "${BASE_URL}/customers" | json
echo

echo "== List customers by name =="
curl -sS "${BASE_URL}/customers?name=Ana" | json
echo

echo "== List customers by salary range =="
curl -sS "${BASE_URL}/customers?minSalary=50000&maxSalary=100000" | json
echo

echo "== Create customer =="
CREATE_BODY=$(curl -sS -X POST "${BASE_URL}/customers" \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana Pérez","address":"Calle Falsa 123","salary":75000}')
echo "${CREATE_BODY}" | json
if command -v jq >/dev/null 2>&1; then
  CUSTOMER_ID=$(echo "${CREATE_BODY}" | jq -r '.id')
  echo "customerId=${CUSTOMER_ID}"
fi
echo

echo "== Get customer by id =="
curl -sS "${BASE_URL}/customers/${CUSTOMER_ID}" | json
echo

echo "== Update customer =="
curl -sS -X PUT "${BASE_URL}/customers/${CUSTOMER_ID}" \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana Actualizada","address":"Nueva Dirección 1","salary":90000}' \
  | json
echo

echo "== Delete customer =="
curl -sS -X DELETE "${BASE_URL}/customers/${CUSTOMER_ID}" | json
echo
