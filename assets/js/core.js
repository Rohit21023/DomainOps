const $ = (id) => document.getElementById(id);
const today = new Date();

today.setHours(0, 0, 0, 0);


const iso = (d) => {

    const x = new Date(d);

    return [

        x.getFullYear(),

        String(
            x.getMonth() + 1
        ).padStart(2, "0"),

        String(
            x.getDate()
        ).padStart(2, "0")

    ].join("-");

};


/**
 * Add a specified number of days
 * to the current initialized date.
 */

const addDays = (n) => {

    let d = new Date(today);

    d.setDate(
        d.getDate() + n
    );

    return iso(d);

};


let domains = [];

try {

    domains = JSON.parse(
        localStorage.getItem("domainops_data_v4") || "[]"
    );

    // Ensure stored domain data is an array
    if (!Array.isArray(domains)) {

        domains = [];

    }

} catch (e) {

    // Reset domain data if loading fails
    domains = [];

}


let currentPage = "overview";


const save = () => {

    try {

        localStorage.setItem(
            "domainops_data_v4",
            JSON.stringify(domains)
        );

    } catch (e) {

        alert(
            "Browser storage unavailable or full. " +
            "Export JSON before closing this page."
        );

    }

};



const daysLeft = (d) => {

    return d

        ? Math.round(

            (
                Date.parse(d + "T00:00:00Z") -

                Date.parse(
                    iso(new Date()) + "T00:00:00Z"
                )
            ) / 86400000

        )

        : NaN;

};

const effectiveStatus = (d) => {

    return (

        d.status === "Expired" ||
        daysLeft(d.expiry) < 0

    )

        ? "Expired"

        : d.status;

};

const risk = (d) => {

    if (effectiveStatus(d) === "Expired") {

        return "Critical";

    }

    if (daysLeft(d.expiry) <= 30) {

        return "High";

    }

    if (
        daysLeft(d.expiry) <= 60 ||
        d.status === "Pending"
    ) {

        return "Medium";

    }

    if (
        !d.expiry ||
        d.status === "Unknown"
    ) {

        return "Unknown";

    }

    return "Low";

};

const money = (n, c) => {

    if (n == null) {

        return "Unknown";

    }

    const currencyPrefix = c

        ? (
            /^[A-Z]{3}$/.test(c)
                ? c + " "
                : ""
        )

        : "";

    const amount = Number(n).toFixed(2);

    const currencySuffix = c

        ? ""

        : " (currency unknown)";

    return (
        currencyPrefix +
        amount +
        currencySuffix
    );

};

const esc = (s) => {

    return String(s ?? "").replace(

        /[&<>"']/g,

        (c) => ({

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#39;"

        }[c])

    );

};

const badge = (v, cl = "") => {

    const badgeClass = cl ||

        String(v)
            .toLowerCase()
            .replaceAll(" ", "");

    return `<span class="pill ${badgeClass}">${esc(v)}</span>`;

};

function filtered() {

    /* Read Filter Values */

    let q = $("globalSearch").value.toLowerCase();

    let src = $("sourceFilter").value;

    let prov = $("providerFilter").value;

    let pri = $("priorityFilter").value;

    let st = $("statusFilter").value;

    let from = $("dateFrom").value;

    let to = $("dateTo").value;


    /* Apply Domain Filters */

    return domains.filter((d) => (

        // Global Search Filter
        (
            !q ||

            (
                d.domain + " " +
                d.provider + " " +
                d.source
            )
                .toLowerCase()
                .includes(q)
        )

        &&

        // Source Filter
        (
            !src ||
            d.source === src
        )

        &&

        // Provider Filter
        (
            !prov ||
            d.provider === prov
        )

        &&

        // Priority Filter
        (
            !pri ||
            d.priority === pri
        )

        &&

        // Domain Status Filter
        (
            !st ||
            effectiveStatus(d) === st
        )

        &&

        // Expiry Start Date Filter
        (
            !from ||
            (d.expiry && d.expiry >= from)
        )

        &&

        // Expiry End Date Filter
        (
            !to ||
            (d.expiry && d.expiry <= to)
        )

    ));

}


function kpi(name, val, hint, cls = "blue") {

    return `

        <div class="kpi">

            <div class="name">
                ${name}
            </div>

            <div class="value ${cls}">
                ${val}
            </div>

            <div class="hint">
                ${hint}
            </div>

        </div>

    `;

}


function setKpis(target, items) {

    $(target).innerHTML = items.join("");

}