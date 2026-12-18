# Етап 5: CD, секрети та моніторинг (Ansible)

Плейбук `site.yml` розгортає production-середовище інтернет-магазину на Docker-хості:

| Плейбук | Що робить |
|---|---|
| `playbooks/vault.yml` | Запускає HashiCorp Vault, генерує паролі (БД, Django, Grafana) і зберігає їх у `secret/shop/production`. Паролі створюються лише один раз |
| `playbooks/app.yml` | Будує образи backend/frontend, піднімає PostgreSQL, Django (gunicorn) та Angular (nginx). Усі паролі читаються з Vault через `community.hashi_vault.vault_kv2_get` |
| `playbooks/monitoring.yml` | Prometheus (конфіг із шаблону Jinja2), node-exporter, postgres-exporter, Grafana з готовим дашбордом. Хендлери перезапускають сервіси лише після зміни конфігурації |

## Запуск (Ubuntu/WSL)

```bash
sudo apt install -y ansible python3-docker python3-hvac
export VAULT_TOKEN=$(openssl rand -hex 16)   # токен Vault не зберігається в репозиторії
cd ansible
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml
```

Після розгортання:

- магазин: http://localhost:8080 (адмінка: `/admin`, логін `admin`)
- Prometheus: http://localhost:9090/targets
- Grafana: http://localhost:3000 (логін `admin`), дашборд «ЕлектроШоп — огляд системи»
- Vault: http://localhost:8200

Паролі можна подивитися у Vault (а не в коді):

```bash
docker exec -e VAULT_TOKEN=$VAULT_TOKEN vault vault kv get secret/shop/production
```

## CI/CD

`.github/workflows/cicd.yml`: lint (flake8, ansible-lint) → PyTest (API) + Cypress (UI) → збірка Docker-образів → `deploy-production` (Ansible + Vault + моніторинг, smoke-тести) для гілки `main`.
