import { randomUUID } from 'node:crypto';
import postgres from 'postgres';
import { describe, expect, it } from 'vitest';
import { clientAddress } from '@/lib/client-address';
import { secureCookies } from '@/lib/cookie-security';
import { asGuest, sha } from '@/lib/shop/db';
import * as shop from '@/lib/shop/orders';

const phone = () => `+97798${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
const ask = (contact: string, source: string) => {
  const guest = sha(randomUUID());
  return asGuest(guest, (tx) => shop.requestCode(tx, guest, contact, source));
};

describe('website database logins', () => {
  it.each([['PUBLIC', 'anon'], ['SHOP', 'shop_app'], ['OWNER', 'owner_app']])(
    '%s login cannot step up to the administrator', async (name, role) => {
      const sql = postgres(process.env[`${name}_DATABASE_URL`]!, { max: 1, connection: { role } });
      try {
        await sql`set role none`;
        await expect(sql`select * from orders`).rejects.toThrow(/permission denied/);
        await expect(sql`set role postgres`).rejects.toThrow(/permission denied/);
        const [me] = await sql`select rolsuper from pg_roles where rolname = current_user`;
        expect(me!.rolsuper).toBe(false);
      } finally { await sql.end(); }
    });
});

describe('sign-in code limits', () => {
  it('one address cannot use up a customer\'s codes', async () => {
    const contact = phone();
    const attacker = sha(randomUUID());
    for (let i = 0; i < 3; i++) await ask(contact, attacker);
    await expect(ask(contact, attacker)).rejects.toThrow('too_many');
    await expect(ask(contact, sha(randomUUID()))).resolves.toMatch(/^\d{6}$/);
  });
  it('one address cannot send codes to endless numbers', async () => {
    const source = sha(randomUUID());
    for (let i = 0; i < 20; i++) await ask(phone(), source);
    await expect(ask(phone(), source)).rejects.toThrow('too_many');
  });
});

describe('spam limits', () => {
  it('caps waiting questions and replies per case, whatever cookie is used', async () => {
    const admin = postgres(process.env.DATABASE_URL!, { max: 1 });
    const rollback = new Error('rollback');
    try {
      await expect(admin.begin(async (tx) => {
        const [c] = await tx`insert into support_cases (contact, channel, category, subject)
          values ('a@example.com', 'website', 'other', 'Test case') returning id`;
        for (let i = 0; i < 10; i++) await tx`insert into support_messages (case_id, from_staff, body) values (${c!.id}, false, 'hello')`;
        await expect(tx.savepoint((sp) => sp`insert into support_messages (case_id, from_staff, body)
          values (${c!.id}, false, 'one more')`)).rejects.toThrow('too_many_cases');
        await tx`insert into support_messages (case_id, from_staff, body) values (${c!.id}, true, 'staff may reply')`;
        await expect(tx.savepoint(async (sp) => {
          for (let i = 0; i <= 100; i++) await sp`insert into product_questions (product_id, guest_hash, body)
            select id, ${`g${i}`}, 'Is this cotton?' from products limit 1`;
        })).rejects.toThrow('too_many_cases');
        throw rollback;
      })).rejects.toBe(rollback);
    } finally { await admin.end(); }
  });
});

describe('cookies', () => {
  it('are secure-only when the site uses HTTPS', () => {
    expect(secureCookies('https://shop.example')).toBe(true);
    expect(secureCookies('http://localhost:3000')).toBe(false);
  });
});

describe('visitor address', () => {
  it('is ignored unless the host header is configured', () => {
    const headers = new Headers({ 'x-real-ip': '203.0.113.9' });
    const before = process.env.CLIENT_IP_HEADER;
    delete process.env.CLIENT_IP_HEADER;
    expect(clientAddress(headers)).toBeNull();
    process.env.CLIENT_IP_HEADER = 'x-real-ip';
    expect(clientAddress(headers)).toBe('203.0.113.9');
    process.env.CLIENT_IP_HEADER = before;
  });
});
