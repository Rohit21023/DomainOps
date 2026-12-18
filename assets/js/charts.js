function baseLayout() {

    return {

        paper_bgcolor: "rgba(0,0,0,0)",

        plot_bgcolor: "rgba(0,0,0,0)",

        font: {
            color: "#aeb7c7",
            size: 11
        },

        margin: {
            l: 35,
            r: 15,
            t: 12,
            b: 38
        },

        legend: {
            orientation: "h",
            y: -0.18
        },

        xaxis: {
            gridcolor: "#2b303a",
            zerolinecolor: "#2b303a"
        },

        yaxis: {
            gridcolor: "#2b303a",
            zerolinecolor: "#2b303a"
        }

    };

}


function chart(id, data, layout = {}) {

    const el = $(id);


    const palette = [
        "#3998f5",
        "#21c6c0",
        "#a78bfa",
        "#f6b94a",
        "#f05d70"
    ];


    const fmt = (n) => {

        return Number(n).toLocaleString("en-US", {
            maximumFractionDigits: 2
        });

    };

    const num = (v) => {

        return Number.isFinite(Number(v))
            ? Math.max(0, Number(v))
            : 0;

    };

    const series = data.map((d, i) => ({

        name: d.name || "",

        color:
            typeof d.marker?.color === "string"
                ? d.marker.color
                : palette[i % palette.length],

        points: (d.x || d.labels || []).map((label, j) => ({

            label: String(label),

            value: num(
                (d.y || d.values || [])[j]
            ),

            color:
                Array.isArray(d.marker?.color)
                    ? d.marker.color[j]
                    : undefined

        }))

    }));

    const points = series.flatMap((s) => s.points);
    if (
        !points.length ||
        (
            !id.startsWith("cost") &&
            !points.some((p) => p.value > 0)
        )
    ) {

        el.innerHTML = `
            <div class="chart-empty">

                <strong>
                    No ${id.startsWith("cost")
                        ? "recorded costs"
                        : "chart data"}
                </strong>

                <span>
                    ${id.startsWith("cost")
                        ? "A known cost and currency are required."
                        : "Upload domain data or reset your filters."}
                </span>

            </div>
        `;

        return;

    }

    if (data[0].type === "pie") {

        const colors =
            data[0].marker.colors || palette;

        const ps = series[0].points;

        const total = ps.reduce(
            (s, p) => s + p.value,
            0
        );

        let end = 0;


        /* Calculate Donut Chart Slices */

        const slices = ps.map((p, i) => {

            let start = end;

            end += (p.value / total) * 100;

            return (
                colors[i % colors.length] +
                " " +
                start +
                "% " +
                end +
                "%"
            );

        });


        /* Render Donut Chart and Legend */

        el.innerHTML = `
            <div class="chart-donut-layout">

                <div
                    class="chart-ring"
                    style="background: conic-gradient(${slices.join(",")})"
                    role="img"
                    aria-label="${esc(
                        ps.map(
                            (p) => p.label + ": " + fmt(p.value)
                        ).join(", ")
                    )}"
                >

                    <div class="chart-ring-center">

                        <strong>
                            ${fmt(total)}
                        </strong>

                        <span>Domains</span>

                    </div>

                </div>

                <div class="chart-legend">

                    ${ps.map((p, i) => `

                        <div class="chart-legend-row">

                            <i
                                style="background: ${colors[i % colors.length]}"
                            ></i>

                            <span>
                                ${esc(p.label)}
                            </span>

                            <strong>
                                ${fmt(p.value)}
                            </strong>

                            <small>
                                ${Math.round(
                                    (p.value / total) * 100
                                )}%
                            </small>

                        </div>

                    `).join("")}

                </div>

            </div>
        `;

        return;

    }


    if (id === "expiryChart") {

        const s = series[0];

        const max = Math.max(
            ...s.points.map((p) => p.value),
            1
        );

        const step = Math.max(
            1,
            Math.ceil((max * 1.12) / 4)
        );

        const top = step * 4;


        /* Render Vertical Column Chart */

        el.innerHTML = `
            <div class="chart-columns-frame">

                <div class="chart-y-axis">

                    ${[4, 3, 2, 1, 0].map((n) => `

                        <span>
                            ${fmt(n * step)}
                        </span>

                    `).join("")}

                </div>

                <div class="chart-x-scroll">

                    <div
                        class="chart-columns"
                        style="
                            grid-template-columns:
                                repeat(
                                    ${s.points.length},
                                    minmax(66px, 1fr)
                                );
                            min-width:
                                ${s.points.length * 66}px;
                        "
                    >

                        <div class="chart-gridlines"></div>

                        ${s.points.map((p) => `

                            <div
                                class="chart-column"
                                title="${esc(
                                    p.label +
                                    ": " +
                                    fmt(p.value) +
                                    " domains"
                                )}"
                            >

                                <div class="chart-column-space">

                                    <div
                                        class="chart-column-bar"
                                        style="
                                            height: ${(p.value / top) * 100}%;
                                            background: ${s.color};
                                        "
                                    >

                                        <span>
                                            ${fmt(p.value)}
                                        </span>

                                    </div>

                                </div>

                                <div class="chart-column-label">

                                    ${esc(p.label)}

                                </div>

                            </div>

                        `).join("")}

                    </div>

                </div>

            </div>
        `;

        return;

    }
    function horizontal(ps, color, max) {

        return ps.map((p) => `

            <div
                class="chart-hrow"
                title="${esc(
                    p.label + ": " + fmt(p.value)
                )}"
            >

                <span class="chart-hlabel">

                    ${esc(p.label)}

                </span>

                <div class="chart-track">

                    <div
                        class="chart-fill"
                        style="
                            width: ${(p.value / max) * 100}%;
                            background: ${p.color || color};
                        "
                    ></div>

                </div>

                <strong>

                    ${fmt(p.value)}

                </strong>

            </div>

        `).join("");

    }

    if (id === "riskChart") {

        let max = Math.max(
            ...points.map((p) => p.value),
            1
        );


        /* Render Grouped Risk Chart */

        el.innerHTML = `
            <div class="chart-group-scroll">

                ${series.map((s) => `

                    <div class="chart-group">

                        <div class="chart-group-title">

                            <i
                                style="background: ${s.color}"
                            ></i>

                            ${esc(s.name)}

                        </div>

                        ${horizontal(
                            s.points,
                            s.color,
                            max
                        )}

                    </div>

                `).join("")}

            </div>
        `;

        return;

    }

    if (id.startsWith("cost")) {

        let groups = Object.create(null);


        /* Group Costs by Currency */

        for (let p of series[0].points) {

            let m = p.label.match(
                /^(.*) \(([A-Z]{3})\)$/
            );

            let c = m ? m[2] : "Unknown";

            (groups[c] ??= []).push({

                label: m ? m[1] : p.label,

                value: p.value

            });

        }


        /* Render Currency-Based Cost Chart */

        el.innerHTML = `
            <div class="chart-bar-scroll">

                ${Object.entries(groups).map(([c, ps]) => `

                    <div class="chart-group-title">

                        ${esc(c)}

                    </div>

                    ${horizontal(

                        ps.sort(
                            (a, b) => b.value - a.value
                        ),

                        series[0].color,

                        Math.max(
                            1,
                            ...ps.map((p) => p.value)
                        )

                    )}

                `).join("")}

            </div>
        `;

        return;

    }

    let ps = series[0].points.sort(
        (a, b) => b.value - a.value
    );

    el.innerHTML = `
        <div class="chart-bar-scroll">

            ${horizontal(

                ps,

                series[0].color,

                Math.max(
                    1,
                    ...ps.map((p) => p.value)
                )

            )}

        </div>
    `;

}