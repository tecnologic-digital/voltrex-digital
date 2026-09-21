import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn'],
  });
}

const basePrisma = globalForPrisma.prisma;

export const db: any = new Proxy(basePrisma, {
  get(target, prop: string) {
    if (prop in target && target[prop] !== undefined) {
      const val = target[prop];
      return typeof val === 'function' ? val.bind(target) : val;
    }

    // Dynamic fallback for models accessed before dev server restart
    const tableMap: Record<string, string> = {
      promotion: "Promotion",
      restockRequest: "RestockRequest",
      customerQuery: "CustomerQuery",
      media: "Media",
      auditLog: "AuditLog",
      siteConfig: "SiteConfig",
      review: "Review",
      category: "Category",
      provider: "Provider",
      product: "Product",
    };

    const tableName = tableMap[prop] || prop.charAt(0).toUpperCase() + prop.slice(1);

    return {
      findMany: async (args: any = {}) => {
        let sql = `SELECT * FROM "${tableName}"`;
        if (args?.where) {
          const keys = Object.keys(args.where).filter(k => args.where[k] !== undefined);
          if (keys.length > 0) {
            const clauses = keys.map((k) => `"${k}" = '${String(args.where[k]).replace(/'/g, "''")}'`).join(" AND ");
            sql += ` WHERE ${clauses}`;
          }
        }
        if (args?.orderBy?.createdAt === "desc") sql += ` ORDER BY "createdAt" DESC`;
        if (args?.take) sql += ` LIMIT ${args.take}`;
        try {
          const rows: any = await target.$queryRawUnsafe(sql);
          return rows.map((r: any) => ({
            ...r,
            active: r.active !== undefined ? Boolean(r.active) : undefined,
            verified: r.verified !== undefined ? Boolean(r.verified) : undefined,
            createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
            updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(),
          }));
        } catch {
          return [];
        }
      },
      findUnique: async (args: any) => {
        try {
          const key = Object.keys(args.where)[0];
          const val = args.where[key];
          const rows: any = await target.$queryRawUnsafe(`SELECT * FROM "${tableName}" WHERE "${key}" = '${String(val).replace(/'/g, "''")}' LIMIT 1`);
          if (!rows || rows.length === 0) return null;
          const r = rows[0];
          return {
            ...r,
            active: r.active !== undefined ? Boolean(r.active) : undefined,
            createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
            updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(),
          };
        } catch {
          return null;
        }
      },
      findFirst: async (args: any = {}) => {
        try {
          let sql = `SELECT * FROM "${tableName}"`;
          if (args?.where) {
            const keys = Object.keys(args.where).filter(k => args.where[k] !== undefined);
            if (keys.length > 0) {
              const clauses = keys.map((k) => `"${k}" = '${String(args.where[k]).replace(/'/g, "''")}'`).join(" AND ");
              sql += ` WHERE ${clauses}`;
            }
          }
          sql += ` LIMIT 1`;
          const rows: any = await target.$queryRawUnsafe(sql);
          if (!rows || rows.length === 0) return null;
          const r = rows[0];
          return {
            ...r,
            active: r.active !== undefined ? Boolean(r.active) : undefined,
            createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
            updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(),
          };
        } catch {
          return null;
        }
      },
      create: async (args: any) => {
        const data = args.data || {};
        const id = data.id || `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
        const fields = ["id", ...Object.keys(data).filter(k => k !== "id")];
        const values = fields.map(f => {
          const v = f === "id" ? id : data[f];
          if (typeof v === "boolean") return v ? 1 : 0;
          if (typeof v === "number") return v;
          if (v === null || v === undefined) return "NULL";
          return `'${String(v).replace(/'/g, "''")}'`;
        });
        const now = new Date().toISOString();
        if (!fields.includes("createdAt")) {
          fields.push("createdAt", "updatedAt");
          values.push(`'${now}'`, `'${now}'`);
        }
        await target.$queryRawUnsafe(`INSERT INTO "${tableName}" (${fields.map(f => `"${f}"`).join(",")}) VALUES (${values.join(",")})`);
        const rows: any = await target.$queryRawUnsafe(`SELECT * FROM "${tableName}" WHERE id = '${id}' LIMIT 1`);
        return rows[0] || { id, ...data };
      },
      update: async (args: any) => {
        const id = args.where.id;
        const data = args.data || {};
        const setClauses = Object.keys(data).map(k => {
          const v = data[k];
          if (typeof v === "boolean") return `"${k}" = ${v ? 1 : 0}`;
          if (typeof v === "number") return `"${k}" = ${v}`;
          if (v === null) return `"${k}" = NULL`;
          return `"${k}" = '${String(v).replace(/'/g, "''")}'`;
        });
        if (setClauses.length > 0) {
          await target.$queryRawUnsafe(`UPDATE "${tableName}" SET ${setClauses.join(", ")}, "updatedAt" = '${new Date().toISOString()}' WHERE id = '${id}'`);
        }
        const rows: any = await target.$queryRawUnsafe(`SELECT * FROM "${tableName}" WHERE id = '${id}' LIMIT 1`);
        return rows[0] || { id, ...data };
      },
      delete: async (args: any) => {
        const id = args.where.id;
        const rows: any = await target.$queryRawUnsafe(`SELECT * FROM "${tableName}" WHERE id = '${id}' LIMIT 1`);
        await target.$queryRawUnsafe(`DELETE FROM "${tableName}" WHERE id = '${id}'`);
        return rows[0] || { id };
      },
      deleteMany: async (args: any = {}) => {
        let sql = `DELETE FROM "${tableName}"`;
        if (args?.where) {
          const keys = Object.keys(args.where).filter(k => args.where[k] !== undefined);
          if (keys.length > 0) {
            const clauses = keys.map((k) => `"${k}" = '${String(args.where[k]).replace(/'/g, "''")}'`).join(" AND ");
            sql += ` WHERE ${clauses}`;
          }
        }
        try {
          await target.$queryRawUnsafe(sql);
          return { count: 1 };
        } catch {
          return { count: 0 };
        }
      },
      count: async () => {
        try {
          const rows: any = await target.$queryRawUnsafe(`SELECT COUNT(*) as count FROM "${tableName}"`);
          return Number(rows[0]?.count || 0);
        } catch {
          return 0;
        }
      },
    };
  },
});