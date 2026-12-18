function render() {
   let ds = filtered();

    let active = ds.filter(
        (d) => effectiveStatus(d) === "Active"
    ).length;

    let expired = ds.filter(
        (d) =>
            d.status === "Expired" ||
            daysLeft(d.expiry) < 0
    ).length;

    let soon = ds.filter(
        (d) =>
            daysLeft(d.expiry) >= 0 &&
            daysLeft(d.expiry) <= 30
    ).length;

    let auto = ds.filter(
        (d) => d.auto === "ON"
    ).length;

    let high = ds.filter(
        (d) => ["High", "Critical"].includes(risk(d))
    ).length;

    let total = ds.reduce(
        (s, d) => s + (+d.cost || 0),
        0
    );


    const pageTitles = {

        overview: "Overview",

        domains: "All Domains",

        raw: "Imported Data",

        renewals: "Renewal Tracker",

        expired: "Expired Domains",

        alerts: "Alerts & Risks",

        costs: "Cost & Savings"

    };

    $("pageTitle").textContent = pageTitles[currentPage];


    setKpis("kpis", [

        kpi(
            "Total Domains",
            ds.length,
            "Domains in selected filters"
        ),

        kpi(
            "Active Domains",
            active,
            "Currently active",
            "green"
        ),

        kpi(
            "Expired / Overdue",
            expired,
            "Needs immediate review",
            "red"
        ),

        kpi(
            "Renew Soon (30 days)",
            soon,
            "Upcoming expiry",
            "yellow"
        ),

        kpi(
            "High / Critical Risk",
            high,
            "Risk flagged domains",
            "red"
        ),

        kpi(
            "Auto Renewal ON",
            auto,
            `${
                ds.length
                    ? Math.round((auto / ds.length) * 100)
                    : 0
            }% of portfolio`,
            "cyan"
        )

    ]);

    const statusLabels = [

        "Active",
        "Pending",
        "Expired",
        "Inactive",
        "Unknown"

    ];

    const statusCounts = statusLabels.map(

        (s) => ds.filter(
            (d) => effectiveStatus(d) === s
        ).length

    );

    chart(

        "statusChart",

        [
            {
                type: "pie",

                hole: 0.68,

                labels: statusLabels,

                values: statusCounts,

                textinfo: "label+value",

                marker: {

                    colors: [
                        "#20c997", // Active
                        "#f6b94a", // Pending
                        "#f05d70", // Expired
                        "#FF0000", // Inactive
                        "#555c69"  // Unknown
                    ]

                }
            }
        ],

        {
            margin: {
                l: 10,
                r: 10,
                t: 10,
                b: 10
            },

            showlegend: false
        }

    );


    let months = Object.create(null);

    ds.forEach((d) => {

        let key = d.expiry

            ? d.expiry.slice(0, 7)

            : "Unknown";

        months[key] = (months[key] || 0) + 1;

    });

    let sorted = Object.entries(months).sort(

        (a, b) => a[0].localeCompare(b[0])

    );

    chart(

        "expiryChart",

        [
            {
                type: "bar",

                x: sorted.map((x) => x[0]),

                y: sorted.map((x) => x[1]),

                marker: {
                    color: "#3998f5"
                },

                hovertemplate:
                    "%{x}: %{y} domains<extra></extra>"
            }
        ],

        {
            bargap: 0.35
        }

    );


    let providers = Object.create(null);

    ds.forEach((d) => {

        providers[d.provider] =
            (providers[d.provider] || 0) + 1;

    });

    chart(

        "providerChart",

        [
            {
                type: "bar",

                x: Object.keys(providers),

                y: Object.values(providers),

                marker: {
                    color: "#21c6c0"
                }
            }
        ],

        {}

    );


    let priorities = [

        "High",
        "Medium",
        "Low",
        "Unknown"

    ].map(

        (p) => ds.filter(
            (d) => d.priority === p
        ).length

    );

    let risks = [

        "Critical",
        "High",
        "Medium",
        "Low",
        "Unknown"

    ].map(

        (p) => ds.filter(
            (d) => risk(d) === p
        ).length

    );

    chart(

        "riskChart",

        [

            /* Priority Analysis */

            {
                type: "bar",

                name: "Priority",

                x: [
                    "High",
                    "Medium",
                    "Low",
                    "Unknown"
                ],

                y: priorities,

                marker: {

                    color: [
                        "#20c997", // High - Green
                        "#f6b94a", // Medium - Yellow
                        "#FF0000", // Low - Red
                        "#555c69"  // Unknown - Grey
                    ]

                }
            },


            /* Risk Analysis */

            {
                type: "bar",

                name: "Risk",

                x: [
                    "Critical",
                    "High",
                    "Medium",
                    "Low",
                    "Unknown"
                ],

                y: risks,

                marker: {

                    color: [
                        "#FF0000", // Critical - Red
                        "#FF8C00", // High - Orange
                        "#f6b94a", // Medium - Yellow
                        "#20c997", // Low - Green
                        "#555c69"  // Unknown - Grey
                    ]

                }
            }

        ],

        {
            barmode: "group"
        }

    );


    let watch = ds

        .filter(
            (d) => daysLeft(d.expiry) <= 60
        )

        .sort(
            (a, b) =>
                daysLeft(a.expiry) -
                daysLeft(b.expiry)
        )

        .slice(0, 8);


    $("watchlist").innerHTML = watch.length

        ? watch.map((d) => `

            <tr>

                <td class="domain">
                    ${esc(d.domain)}
                </td>

                <td>
                    ${esc(d.source)}
                </td>

                <td>
                    ${esc(d.provider)}
                </td>

                <td>
                    ${d.expiry || "Unknown"}
                </td>

                <td class="${
                    daysLeft(d.expiry) < 0
                        ? "red"
                        : "yellow"
                }">
                    ${daysLeft(d.expiry)}
                </td>

                <td>
                    ${badge(
                        d.auto,
                        d.auto === "ON"
                            ? "active"
                            : d.auto === "OFF"
                                ? "off"
                                : "unknown"
                    )}
                </td>

                <td>
                    ${badge(
                        risk(d),
                        risk(d).toLowerCase()
                    )}
                </td>

            </tr>

        `).join("")

        : `

            <tr>
                <td colspan="7" class="empty">
                    No known expiry dates due within 60 days.
                    Check Unknown expiry records in All Domains.
                </td>
            </tr>

        `;


    renderTables(ds);

    renderOther(
        ds,
        total,
        active,
        expired,
        soon,
        high
    );

}


function renderTables(ds) {

    let tableDs = [...ds];

    let q = $("tableSearch").value.toLowerCase();

    let sort = $("tableSort").value;


    tableDs = tableDs.filter((d) =>

        (
            d.domain + " " +
            d.provider + " " +
            d.source
        )
            .toLowerCase()
            .includes(q)

    );

    tableDs.sort((a, b) => {

        if (sort === "name") {

            return a.domain.localeCompare(b.domain);

        }

        if (sort === "cost") {

            return b.cost - a.cost;

        }

        if (sort === "risk") {

            const riskOrder = [

                "Critical",
                "High",
                "Medium",
                "Low",
                "Unknown"

            ];

            return (

                riskOrder.indexOf(risk(a)) -

                riskOrder.indexOf(risk(b))

            );

        }

        return a.expiry.localeCompare(b.expiry);

    });


  
    $("domainCount").textContent =
        `${tableDs.length} domains shown · ` +
        `${ds.length} match global filters`;


    $("domainRows").innerHTML = tableDs.map((d) => `

        <tr>

            <td class="domain">
                ${esc(d.domain)}
            </td>

            <td>
                ${esc(d.source)}
            </td>

            <td>
                ${esc(d.provider)}
            </td>

            <td>
                ${badge(
                    d.priority,
                    d.priority.toLowerCase()
                )}
            </td>

            <td>
                ${d.purchase || "—"}
            </td>

            <td>
                ${d.expiry || "Unknown"}
            </td>

            <td>
                ${badge(effectiveStatus(d))}
            </td>

            <td>
                ${badge(
                    d.renewal,

                    d.renewal === "Overdue"
                        ? "expired"

                        : d.renewal === "Renew Soon" ||
                          d.renewal === "Renew Now"
                            ? "warning"

                            : "active"
                )}
            </td>

            <td>
                ${badge(
                    d.auto,

                    d.auto === "ON"
                        ? "active"

                        : d.auto === "OFF"
                            ? "off"

                            : "unknown"
                )}
            </td>

            <td>
                ${money(d.cost, d.currency)}
            </td>

            <td>
                ${badge(
                    risk(d),
                    risk(d).toLowerCase()
                )}
            </td>

            <td>

                <button onclick="editDomain('${d.id}')">
                    Edit
                </button>

                <button
                    class="danger"
                    onclick="deleteDomain('${d.id}')"
                >
                    Delete
                </button>

            </td>

        </tr>

    `).join("") || `

        <tr>
            <td colspan="12" class="empty">
                No domains found.
            </td>
        </tr>

    `;
    let ren = ds

        .filter(
            (d) => daysLeft(d.expiry) <= 90
        )

        .sort(
            (a, b) =>
                daysLeft(a.expiry) -
                daysLeft(b.expiry)
        );


    $("renewalRows").innerHTML = ren.map((d) => `

        <tr>

            <td class="domain">
                ${esc(d.domain)}
            </td>

            <td>
                ${d.expiry || "Unknown"}
            </td>

            <td class="${
                daysLeft(d.expiry) <= 30
                    ? "red"
                    : "yellow"
            }">
                ${daysLeft(d.expiry)}
            </td>

            <td>
                ${badge(d.renewal)}
            </td>

            <td>
                ${badge(
                    d.auto,

                    d.auto === "ON"
                        ? "active"

                        : d.auto === "OFF"
                            ? "off"

                            : "unknown"
                )}
            </td>

            <td>
                ${esc(d.provider)}
            </td>

            <td>
                ${badge(
                    risk(d),
                    risk(d).toLowerCase()
                )}
            </td>

            <td>

                <button onclick="editDomain('${d.id}')">
                    Update
                </button>

            </td>

        </tr>

    `).join("") || `

        <tr>
            <td colspan="8" class="empty">
                No upcoming renewals.
            </td>
        </tr>

    `;

    let ex = ds.filter(

        (d) =>
            d.status === "Expired" ||
            daysLeft(d.expiry) < 0

    );


    $("expiredRows").innerHTML = ex.map((d) => `

        <tr>

            <td class="domain">
                ${esc(d.domain)}
            </td>

            <td>
                ${esc(d.source)}
            </td>

            <td>
                ${esc(d.provider)}
            </td>

            <td>
                ${d.expiry || "Unknown"}
            </td>

            <td>
                ${
                    d.expiry
                        ? Math.max(0, -daysLeft(d.expiry))
                        : "Unknown"
                }
            </td>

            <td>
                ${badge(d.status, "expired")}
            </td>

            <td>
                ${badge(d.renewal, "expired")}
            </td>

            <td>

                <button onclick="editDomain('${d.id}')">
                    Review
                </button>

            </td>

        </tr>

    `).join("") || `

        <tr>
            <td colspan="8" class="empty">
                No expired domains in this view.
            </td>
        </tr>

    `;

    $("costRows").innerHTML = ds.map((d) => `

        <tr>

            <td class="domain">
                ${esc(d.domain)}
            </td>

            <td>
                ${esc(d.source)}
            </td>

            <td>
                ${esc(d.provider)}
            </td>

            <td>
                ${
                    d.cost == null
                        ? "Unknown"
                        : Number(d.cost).toFixed(2)
                }
            </td>

            <td>
                ${esc(d.currency || "Unknown")}
            </td>

            <td>
                ${d.expiry || "Unknown"}
            </td>

        </tr>

    `).join("") || `

        <tr>
            <td colspan="6" class="empty">
                No cost records.
            </td>
        </tr>

    `;

}
function renderOther(
    ds,
    total,
    active,
    expired,
    soon,
    high
) {

    let ren = ds.filter(
        (d) => daysLeft(d.expiry) <= 90
    );
    setKpis("renewalKpis", [

        kpi(

            "Due in 30 days",

            ds.filter(
                (d) =>
                    daysLeft(d.expiry) <= 30 &&
                    daysLeft(d.expiry) >= 0
            ).length,

            "Immediate renewal window",

            "yellow"

        ),

        kpi(

            "Due in 31–90 days",

            ds.filter(
                (d) =>
                    daysLeft(d.expiry) > 30 &&
                    daysLeft(d.expiry) <= 90
            ).length,

            "Plan renewal",

            "blue"

        ),

        kpi(

            "Auto Renewal OFF",

            ds.filter(
                (d) =>
                    d.auto === "OFF" &&
                    daysLeft(d.expiry) <= 90
            ).length,

            "Manual action may be needed",

            "red"

        )

    ]);

    setKpis("expiredKpis", [

        kpi(
            "Expired Domains",
            expired,
            "Expired or past expiry date",
            "red"
        ),

        kpi(

            "Inactive / Expired",

            ds.filter(
                (d) => d.status === "Expired"
            ).length,

            "Status marked expired",

            "yellow"

        ),

        kpi(
            "Active Domains",
            active,
            "Current active assets",
            "green"
        )

    ]);

 setKpis("alertKpis", [

        kpi(
            "Total Risk Alerts",
            high,
            "High and critical risk",
            "red"
        ),

        kpi(

            "Auto Renewal OFF",

            ds.filter(
                (d) => d.auto === "OFF"
            ).length,

            "Manual renewal exposure",

            "yellow"

        ),

        kpi(
            "Expired Domains",
            expired,
            "Past expiry date",
            "red"
        )

    ]);
    let currencyTotals = Object.create(null);

    ds.forEach((d) => {

        if (d.cost != null && d.currency) {

            currencyTotals[d.currency] =

                (currencyTotals[d.currency] || 0) +

                Number(d.cost);

        }

    });

    let costSummary = Object.entries(currencyTotals)

        .map(
            ([c, v]) => `${c} ${v.toFixed(2)}`
        )

        .join(" + ") || "—";

    setKpis("costKpis", [

        kpi(
            "Recorded Domain Cost",
            costSummary,
            "Separated by currency · no conversion assumed",
            "cyan"
        ),

        kpi(

            "Domains with Cost",

            ds.filter(
                (d) => d.cost != null
            ).length,

            "Cost record available",

            "blue"

        ),

        kpi(
            "Currencies Used",
            Object.keys(currencyTotals).length,
            "Amounts are not combined across currencies",
            "yellow"
        )

    ]);

    let alerts = [];

    ds.forEach((d) => {

        let left = daysLeft(d.expiry);


        /* Critical Alert - Expired Domain */

        if (
            d.status === "Expired" ||
            left < 0
        ) {

            alerts.push({

                level: "Critical",

                title:
                    `${d.domain} has expired`,

                desc:
                    `Expiry ${d.expiry || "Unknown"} · ` +
                    `${Math.abs(left)} days overdue · ` +
                    `${d.provider}`

            });

        }


        /* High Alert - Upcoming Expiry */

        else if (left <= 30) {

            alerts.push({

                level: "High",

                title:
                    `${d.domain} expires in ${left} days`,

                desc:
                    `Auto renewal ${d.auto} · ` +
                    `${d.provider} · ` +
                    `${d.expiry || "Unknown"}`

            });

        }


        /* Medium Alert - Manual Renewal */

        else if (
            left <= 60 &&
            d.auto === "OFF"
        ) {

            alerts.push({

                level: "Medium",

                title:
                    `${d.domain} renewal needs checking`,

                desc:
                    `Expires in ${left} days ` +
                    `and auto-renew is OFF.`

            });

        }


        /* Medium Alert - Incomplete Data */

        if (
            !d.expiry ||
            d.auto === "Unknown" ||
            d.status === "Unknown"
        ) {

            alerts.push({

                level: "Medium",

                title:
                    `${d.domain}: incomplete data`,

                desc: [

                    !d.expiry
                        ? "Expiry date unknown"
                        : "",

                    d.auto === "Unknown"
                        ? "Auto renewal unknown"
                        : "",

                    d.status === "Unknown"
                        ? "Status unknown"
                        : ""

                ]
                    .filter(Boolean)
                    .join(" · ")

            });

        }


        /* Medium Alert - Pending Domain */

        if (d.status === "Pending") {

            alerts.push({

                level: "Medium",

                title:
                    `${d.domain} is marked Pending`,

                desc:
                    "Confirm activation and ownership status."

            });

        }

    });
    $("alertList").innerHTML = alerts.length

        ? alerts

            .sort((a, b) => {

                const alertOrder = [

                    "Critical",
                    "High",
                    "Medium"

                ];

                return (

                    alertOrder.indexOf(a.level) -

                    alertOrder.indexOf(b.level)

                );

            })

            .map((a) => `

                <div class="alert">

                    <div class="alert-left">

                        <span class="alert-icon">

                            ${
                                a.level === "Critical"
                                    ? "🔴"

                                    : a.level === "High"
                                        ? "🟠"

                                        : "🟡"
                            }

                        </span>

                        <div>

                            <strong>
                                ${esc(a.title)}
                            </strong>

                            <small>
                                ${esc(a.desc)}
                            </small>

                        </div>

                    </div>

                    ${badge(
                        a.level,
                        a.level.toLowerCase()
                    )}

                </div>

            `).join("")

        : `

            <div class="empty">
                No alerts in this filtered view.
            </div>

        `;
    let byP = Object.create(null);

    let byS = Object.create(null);

    ds.forEach((d) => {

        // Skip domains without cost or currency
        if (d.cost == null || !d.currency) {

            return;

        }

        let p =
            d.provider + " (" + d.currency + ")";

        let k =
            d.source + " (" + d.currency + ")";


        // Group costs by provider
        byP[p] =

            (byP[p] || 0) +

            Number(d.cost);


        // Group costs by project
        byS[k] =

            (byS[k] || 0) +

            Number(d.cost);

    });
    chart(

        "costProviderChart",

        [
            {
                type: "bar",

                x: Object.keys(byP),

                y: Object.values(byP),

                marker: {
                    color: "#21c6c0"
                }
            }
        ],

        {
            yaxis: {

                ...baseLayout().yaxis,

                title: "Recorded cost"

            }
        }

    );
    chart(

        "costProjectChart",

        [
            {
                type: "bar",

                x: Object.keys(byS),

                y: Object.values(byS),

                marker: {
                    color: "#a78bfa"
                }
            }
        ],

        {
            yaxis: {

                ...baseLayout().yaxis,

                title: "Recorded cost"

            }
        }

    );

}