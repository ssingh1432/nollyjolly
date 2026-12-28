process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
for (const [name, login] of [['PUBLIC', 'web_public'], ['SHOP', 'web_shop'], ['OWNER', 'web_owner']]) {
  const url = new URL(process.env.DATABASE_URL);
  url.username = login!;
  url.password = 'local_only';
  process.env[`${name}_DATABASE_URL`] ??= url.toString();
}
