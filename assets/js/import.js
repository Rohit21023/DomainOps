
const aliases = {
    domain: [
        "domain",
        "domain name",
        "domains",
        "website",
        "website url",
        "host",
        "hostname",
        "url",
        "domain url",
        "domain / website",
        "domain list",
        "domain link",
        "domain address",
        "site url",
        "site name"
    ],

    source: [
        "source",
        "project",
        "project name",
        "project/source",
        "brand",
        "brand name",
        "campaign",
        "team",
        "platform"
    ],

    provider: [
        "provider",
        "registrar",
        "domain registrar",
        "domain provider",
        "registrar name",
        "vendor",
        "hosting provider",
        "purchased from"
    ],

    priority: [
        "priority",
        "domain priority",
        "importance"
    ],

    purchase: [
        "purchase",
        "purchase date",
        "purchased date",
        "registration date",
        "registered on",
        "created date",
        "date of purchase"
    ],

    expiry: [
        "expiry",
        "expiry date",
        "expiration",
        "expiration date",
        "expire date",
        "expired date",
        "expires",
        "expires at",
        "domain expiry date",
        "domain expiration date",
        "valid until",
        "renewal date",
        "next renewal date"
    ],

    status: [
        "status",
        "domain status",
        "domain state",
        "current status"
    ],

    renewal: [
        "renewal",
        "renewal status",
        "renew status",
        "renewal state"
    ],

    auto: [
        "auto",
        "auto renewal",
        "auto renew",
        "auto renewal status",
        "autorenewal",
        "auto-renewal",
        "auto renew status"
    ],

    cost: [
        "cost",
        "domain cost",
        "price",
        "purchase cost",
        "renewal cost",
        "amount",
        "domain price"
    ],

    currency: [
        "currency",
        "currency code"
    ],

    updated: [
        "updated",
        "last updated",
        "updated date",
        "modified date"
    ]
};


// ==========================================
// FIELD LABELS
// ==========================================

const labels = {
    domain: "Domain name",
    source: "Project / Source",
    provider: "Registrar / Provider",
    priority: "Priority",
    purchase: "Purchase date",
    expiry: "Expiry date",
    status: "Domain status",
    renewal: "Renewal status",
    auto: "Auto renewal",
    cost: "Cost",
    currency: "Currency",
    updated: "Last updated"
};


// ==========================================
// NORMALIZE VALUES
// ==========================================

const norm = v =>
    String(v ?? "")
        .toLowerCase()
        .normalize("NFKC")
        .replace(/[^a-z0-9]/g, "");


// ==========================================
// UNWRAP JSON VALUES
// ==========================================

function unwrap(v) {

    if (v == null) {
        return "";
    }

    if (Array.isArray(v)) {
        return v
            .map(unwrap)
            .filter(v => v !== "")
            .join(", ");
    }

    if (typeof v === "object") {

        for (const k of [
            "text",
            "name",
            "label",
            "value",
            "displayValue",
            "formattedValue",
            "link",
            "url",
            "email",
            "checked"
        ]) {

            if (v[k] != null) {
                return unwrap(v[k]);
            }

        }

        return "";
    }

    return v;
}


// ==========================================
// ISO DATE CONVERSION
// ==========================================

function isoParts(y, m, d) {

    y = Number(y);
    m = Number(m);
    d = Number(d);

    const t = new Date(Date.UTC(y, m - 1, d));

    return (
        y >= 1900 &&
        y <= 2200 &&
        t.getUTCFullYear() === y &&
        t.getUTCMonth() === m - 1 &&
        t.getUTCDate() === d
    )
        ? t.toISOString().slice(0, 10)
        : "";
}


// ==========================================
// NORMALIZE DATE FORMAT
// ==========================================

function normalizeDate(v, order) {

    v = unwrap(v);

    if (v === "") {
        return "";
    }

    const s = String(v).trim();

    let m = s.match(
        /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[T\s])/
    );

    if (m) {
        return isoParts(m[1], m[2], m[3]);
    }

    m = s.match(
        /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:$|\s)/
    );

    if (m) {

        let a = +m[1];
        let b = +m[2];

        if (a > 12) {
            return isoParts(m[3], b, a);
        }

        if (b > 12) {
            return isoParts(m[3], a, b);
        }

        return order === "DMY"
            ? isoParts(m[3], b, a)
            : order === "MDY"
                ? isoParts(m[3], a, b)
                : a === b
                    ? isoParts(m[3], a, b)
                    : "";
    }

    if (/^\d+(?:\.\d+)?$/.test(s)) {

        let n = Number(s);

        let dt =
            n >= 1e12 && n < 1e14
                ? new Date(n)
                : n >= 1e9 && n < 1e11
                    ? new Date(n * 1000)
                    : n >= 20000 && n <= 100000
                        ? new Date(
                            Date.UTC(1899, 11, 30) +
                            Math.floor(n) * 86400000
                        )
                        : null;

        return dt && !isNaN(+dt)
            ? dt.toISOString().slice(0, 10)
            : "";
    }

    if (/[a-z]{3}/i.test(s) && /\b\d{4}\b/.test(s)) {

        let t = new Date(s);

        if (!isNaN(+t)) {
            return isoParts(
                t.getFullYear(),
                t.getMonth() + 1,
                t.getDate()
            );
        }

    }

    return "";
}


// ==========================================
// JSON COLLECTION EXTRACTION
// ==========================================

function collections(data) {

    let candidates = [];

    function walk(v, path, depth) {

        if (
            depth > 10 ||
            !v ||
            typeof v !== "object"
        ) {
            return;
        }

        if (Array.isArray(v)) {

            if (
                v.length > 1 &&
                Array.isArray(v[0]) &&
                v[0].some(x => typeof x === "string") &&
                v.every(Array.isArray)
            ) {

                let hi = v.slice(0, 8).findIndex(row =>
                    row.some(x =>
                        typeof x === "string" &&
                        aliases.domain.map(norm).includes(norm(x))
                    )
                );

                if (hi < 0) {
                    hi = 0;
                }

                let used = new Set();

                let headers = v[hi].map((h, i) => {

                    let key = String(
                        unwrap(h) || "Column " + (i + 1)
                    );

                    while (used.has(key)) {
                        key += " (" + (i + 1) + ")";
                    }

                    used.add(key);

                    return key;
                });

                let rows = v
                    .slice(hi + 1)
                    .map(row =>
                        Object.fromEntries(
                            Array.from(
                                {
                                    length: Math.max(
                                        headers.length,
                                        row.length
                                    )
                                },
                                (_, i) => [
                                    headers[i] || "Column " + (i + 1),
                                    row[i]
                                ]
                            )
                        )
                    )
                    .filter(r =>
                        Object.values(r).some(x =>
                            x !== null &&
                            x !== "" &&
                            x !== undefined
                        )
                    );

                if (rows.length) {
                    candidates.push({
                        path,
                        rows
                    });
                }

                return;
            }

            if (
                v.some(x =>
                    x &&
                    typeof x === "object" &&
                    !Array.isArray(x)
                )
            ) {

                let rows = v.filter(x =>
                    x &&
                    typeof x === "object" &&
                    !Array.isArray(x)
                );

                candidates.push({
                    path,
                    rows
                });

                for (
                    let i = 0;
                    i < Math.min(rows.length, 30);
                    i++
                ) {

                    let r = rows[i];

                    if (!r.fields) {

                        for (let [k, x] of Object.entries(r)) {

                            if (
                                x &&
                                typeof x === "object" &&
                                (
                                    !Array.isArray(x) ||
                                    x.some(z =>
                                        Array.isArray(z) ||
                                        (
                                            z &&
                                            typeof z === "object" &&
                                            (
                                                "fields" in z ||
                                                "domain" in z
                                            )
                                        )
                                    )
                                )
                            ) {

                                walk(
                                    x,
                                    path + "[" + i + "]." + k,
                                    depth + 1
                                );

                            }

                        }

                    }

                }

                return;
            }

            if (
                v.length &&
                v.every(x => typeof x === "string") &&
                v.some(domainLike)
            ) {

                candidates.push({
                    path,
                    rows: v.map(domain => ({
                        domain
                    }))
                });

            }

            return;
        }

        let keys = Object.keys(v);

        if (
            keys.some(k =>
                aliases.domain.map(norm).includes(norm(k))
            )
        ) {

            candidates.push({
                path,
                rows: [v]
            });

        }

        for (const [k, x] of Object.entries(v)) {

            walk(
                x,
                path + "." + k,
                depth + 1
            );

        }

    }

    walk(data, "JSON", 0);

    return candidates;
}


// ==========================================
// FLATTEN JSON ROWS
// ==========================================

function flatten(row) {

    const base =
        row.fields &&
        typeof row.fields === "object"
            ? row.fields
            : row;

    let out = Object.create(null);

    for (const [k, v] of Object.entries(base)) {

        out[k] = unwrap(v);

        if (
            v &&
            typeof v === "object" &&
            !Array.isArray(v) &&
            unwrap(v) === ""
        ) {

            for (const [a, b] of Object.entries(v)) {

                out[k + "." + a] = unwrap(b);

            }

        }

    }

    return out;
}


// ==========================================
// NORMALIZE FIELD CHOICES
// ==========================================

const choices = (v, map) => {

    const key = norm(v);

    for (const [label, variants] of Object.entries(map)) {

        if (
            [label, ...variants].some(x =>
                norm(x) === key
            )
        ) {
            return label;
        }

    }

    return "Unknown";
};


// ==========================================
// NORMALIZE DOMAIN RECORD
// ==========================================

function normalizeRow(row, mapping, order, index) {

    const flat = flatten(row);

    const get = k =>
        mapping[k]
            ? flat[mapping[k]]
            : "";

    const str = k =>
        String(get(k) ?? "").trim();

    let domain = str("domain");

    if (
        !domain ||
        [
            "unknown",
            "na",
            "none",
            "null",
            "-"
        ].includes(domain.toLowerCase())
    ) {
        return null;
    }

    let expiry = normalizeDate(
        get("expiry"),
        order
    );

    let purchase = normalizeDate(
        get("purchase"),
        order
    );

    let updated = normalizeDate(
        get("updated"),
        order
    );

    let status = choices(str("status"), {

        Active: [
            "live",
            "enabled",
            "registered",
            "valid",
            "online"
        ],

        Pending: [
            "processing",
            "in progress",
            "awaiting"
        ],

        Expired: [
            "expire",
            "lapsed",
            "overdue"
        ],

        Inactive: [
            "disabled",
            "suspended",
            "offline",
            "not active",
            "cancelled"
        ]

    });

    let auto = choices(str("auto"), {

        ON: [
            "yes",
            "true",
            "enabled",
            "1",
            "enable",
            "auto",
            "auto renewal on"
        ],

        OFF: [
            "no",
            "false",
            "disabled",
            "0",
            "disable",
            "manual",
            "auto renewal off"
        ]

    });

    let priority = choices(str("priority"), {

        High: [
            "urgent",
            "critical",
            "p1"
        ],

        Medium: [
            "normal",
            "moderate",
            "p2"
        ],

        Low: [
            "p3"
        ]

    });

    let renewal = choices(str("renewal"), {

        "Not Due": [
            "not required"
        ],

        "Renew Soon": [
            "due soon",
            "upcoming"
        ],

        "Renew Now": [
            "due",
            "renewal due"
        ],

        Renewed: [
            "completed",
            "renewal completed"
        ],

        Overdue: [
            "expired",
            "past due"
        ]

    });

    let costText = str("cost");

    let currency = str("currency").toUpperCase();

    if (!/^[A-Z]{3}$/.test(currency)) {

        let cm = costText.match(
            /\b(AED|USD|INR|EUR|GBP|SGD|CAD|AUD)\b/i
        );

        currency = cm
            ? cm[1].toUpperCase()
            : costText.includes("₹")
                ? "INR"
                : "";

    }

    let costClean = costText
        .replace(/\b[A-Z]{3}\b/gi, "")
        .replace(/[$₹€£,\s]/g, "");

    let cost = /^\d+(?:\.\d+)?$/.test(costClean)
        ? Number(costClean)
        : null;

    return {
        id: "import-" + index,
        domain,
        source: str("source") || "Unknown",
        provider: str("provider") || "Unknown",
        priority,
        purchase,
        expiry,
        status,
        renewal,
        auto,
        cost,
        currency,
        updated,
        original: row
    };
}


// ==========================================
// LOCAL STORAGE
// ==========================================

let rawRows = [];

let importInfo = null;

try {

    let saved = JSON.parse(
        localStorage.getItem("domainops_import_v4") || "null"
    );

    if (saved) {

        rawRows = saved.rows || [];

        importInfo = saved.info || null;

    }

} catch (e) {}


// ==========================================
// DOMAIN VALIDATION
// ==========================================

function domainLike(v) {

    let a = String(v ?? "").trim();

    if (!a || a.includes("@")) {
        return false;
    }

    return /^(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]{1,63}(?::\d+)?(?:[/?#][^\s]*)?$/i.test(a);
}


// ==========================================
// AUTOMATIC COLUMN MAPPING
// ==========================================

function mappingFor(rows) {

    let flat = rows.map(flatten);

    let cols = [
        ...new Set(
            flat.flatMap(Object.keys)
        )
    ];

    let map = {};

    let score = (key, c) => {

        let n = norm(c);

        let a = aliases[key].map(norm);

        let parts = c.split(".").map(norm);

        let ix = a.indexOf(n);

        if (ix >= 0) {
            return 1000 - ix;
        }

        let suffix = a.findIndex(x =>
            parts.includes(x)
        );

        if (suffix >= 0) {
            return 800 - suffix;
        }

        if (
            key === "domain" &&
            /domain|website|hostname/.test(n) &&
            !/cost|price|status|expiry|expire|registrar|provider|renew|purchase|date|priority|count|type|id|currency/.test(n)
        ) {
            return 500;
        }

        if (
            key === "expiry" &&
            /expir|validuntil|expires/.test(n) &&
            !/status|days|count/.test(n)
        ) {
            return 500;
        }

        if (
            key === "auto" &&
            /auto.*renew|renew.*auto/.test(n)
        ) {
            return 500;
        }

        if (
            key === "provider" &&
            /registrar|domainprovider/.test(n)
        ) {
            return 500;
        }

        if (
            key === "purchase" &&
            /purchas|registration|registered/.test(n) &&
            /date|on|at/.test(n)
        ) {
            return 500;
        }

        return 0;
    };

    for (let k of Object.keys(aliases)) {

        let ranked = cols
            .map(c => ({
                c,
                s: score(k, c)
            }))
            .filter(x => x.s > 0)
            .sort((a, b) => b.s - a.s);

        if (ranked.length) {

            map[k] = ranked[0].c;

        }

    }

    if (
        !map.domain ||
        !flat.some(r => domainLike(r[map.domain]))
    ) {

        let candidates = cols
            .map(c => {

                let non = flat
                    .map(r => r[c])
                    .filter(v =>
                        v !== "" &&
                        v != null
                    );

                let good = non.filter(domainLike).length;

                return {
                    c,
                    good,
                    ratio: good / (non.length || 1)
                };

            })
            .filter(x =>
                x.good > 0 &&
                x.ratio >= 0.75
            )
            .sort((a, b) =>
                b.good - a.good ||
                b.ratio - a.ratio
            );

        if (candidates.length) {

            map.domain = candidates[0].c;

        }

    }

    return map;
}


// ==========================================
// DETECT DATE ORDER
// ==========================================

function dateOrderFor(rows, map) {

    let dmy = 0;

    let mdy = 0;

    for (let r of rows) {

        let f = flatten(r);

        for (let k of [
            "expiry",
            "purchase",
            "updated"
        ]) {

            let m = String(f[map[k]] ?? "").match(
                /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}/
            );

            if (m) {

                if (+m[1] > 12 && +m[2] <= 12) {
                    dmy++;
                }

                if (+m[2] > 12 && +m[1] <= 12) {
                    mdy++;
                }

            }

        }

    }

    return dmy && !mdy
        ? "DMY"
        : mdy && !dmy
            ? "MDY"
            : "";
}


// ==========================================
// PARSE IMPORTED JSON
// ==========================================

function parseImport(data) {

    let candidates = collections(data);

    if (!candidates.length) {

        throw Error("No records found in JSON.");

    }

    let ranked = candidates
        .map(c => {

            let map = mappingFor(c.rows);

            let domainCount = map.domain
                ? c.rows.filter(r =>
                    String(
                        flatten(r)[map.domain] ?? ""
                    ).trim()
                ).length
                : 0;

            let valid = map.domain
                ? c.rows.filter(r =>
                    domainLike(
                        flatten(r)[map.domain]
                    )
                ).length
                : 0;

            return {
                ...c,
                map,
                valid,
                domainCount,
                rank:
                    (
                        valid
                            ? 1000000
                            : domainCount
                                ? 100000
                                : 0
                    ) +
                    valid * 100 +
                    Object.keys(map).length * 20 +
                    c.rows.length
            };

        })
        .sort((a, b) => b.rank - a.rank);

    let best = ranked[0];

    let order = dateOrderFor(
        best.rows,
        best.map
    );

    let normalized = best.rows
        .map((r, i) =>
            normalizeRow(
                r,
                best.map,
                order,
                i
            )
        )
        .filter(Boolean);

    return {

        rows: best.rows,

        domains: normalized,

        info: {
            path: best.path,
            order,
            mapped: Object.keys(best.map).length,
            domains: normalized.length,
            total: best.rows.length,

            unknown: normalized.filter(d =>
                !d.expiry
            ).length,

            autoUnknown: normalized.filter(d =>
                d.auto === "Unknown"
            ).length
        }

    };
}


// ==========================================
// ORIGINAL CELL VALUES
// ==========================================

function originalCell(v) {

    if (v == null) {
        return "";
    }

    if (typeof v === "object") {

        let x = unwrap(v);

        return x === ""
            ? JSON.stringify(v)
            : String(x);

    }

    return String(v);
}


// ==========================================
// ORIGINAL JSON FIELDS
// ==========================================

function originalFields(r) {

    return (
        r &&
        r.fields &&
        typeof r.fields === "object" &&
        !Array.isArray(r.fields)
    )
        ? r.fields
        : r;
}


// ==========================================
// RENDER IMPORTED DATA TABLE
// ==========================================

function renderRaw() {

    let all = rawRows.map(originalFields);

    let cols = [
        ...new Set(
            all.flatMap(r => Object.keys(r))
        )
    ];

    let q = $("rawSearch").value.toLowerCase();

    let rows = all.filter(r =>
        !q ||
        Object.values(r).some(v =>
            originalCell(v)
                .toLowerCase()
                .includes(q)
        )
    );

    $("rawHead").innerHTML =
        "<tr>" +
        cols.map(c =>
            "<th>" + esc(c) + "</th>"
        ).join("") +
        "</tr>";

    $("rawBody").innerHTML =
        rows.map(r =>
            "<tr>" +
            cols.map(c =>
                "<td>" +
                esc(originalCell(r[c])) +
                "</td>"
            ).join("") +
            "</tr>"
        ).join("") ||
        '<tr><td class="empty">No imported rows to show.</td></tr>';

    $("rawCount").textContent =
        rows.length +
        " of " +
        all.length +
        " rows · " +
        cols.length +
        " original columns";
}


// ==========================================
// DISPLAY IMPORT INFORMATION
// ==========================================

function showImportInfo() {

    let node = $("importNotice");

    if (!importInfo) {

        node.style.display = "none";

        return;
    }

    node.style.display = "block";

    node.textContent =
        importInfo.total +
        " JSON rows loaded · " +
        importInfo.domains +
        " domain records recognized · " +
        importInfo.unknown +
        " unknown expiry dates · " +
        importInfo.autoUnknown +
        " unknown auto-renew values. " +

        (
            importInfo.domains === 0
                ? "Domain column not recognized; see Imported Data for all rows."
                : "Original columns available in Imported Data."
        ) +

        (
            importInfo.order
                ? " Date format detected: " +
                  importInfo.order +
                  "."
                : " Ambiguous dates remain Unknown."
        );
}
