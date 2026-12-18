function fillFilters() {

    const set = (id, vals) => {

        let el = $(id);

        // Preserve currently selected value
        let v = el.value;

        // Generate filter options
        el.innerHTML = `

            <option value="">
                All ${id === "sourceFilter" ? "sources" : "providers"}
            </option>

            ${vals.sort().map((x) => `

                <option>
                    ${esc(x)}
                </option>

            `).join("")}

        `;

        // Restore previously selected value
        el.value = v;

    };


    /* Populate Source Filter */

    set(

        "sourceFilter",

        [
            ...new Set(
                domains.map((d) => d.source)
            )
        ]

    );


    /* Populate Provider Filter */

    set(

        "providerFilter",

        [
            ...new Set(
                domains.map((d) => d.provider)
            )
        ]

    );

}

function showPage(p) {

    // Update current page
    currentPage = p;


    // Hide all dashboard pages
    document.querySelectorAll(".page").forEach((x) => {

        x.classList.remove("active");

    });


    // Display selected page
    $("page-" + p).classList.add("active");


    // Update active sidebar navigation button
    document.querySelectorAll(".nav button").forEach((x) => {

        x.classList.toggle(

            "active",

            x.dataset.page === p

        );

    });


    // Refresh dashboard content
    render();

}
function toast(s) {

    // Set notification message
    $("toast").textContent = s;


    // Display notification
    $("toast").classList.add("show");


    // Automatically hide notification
    setTimeout(() => {

        $("toast").classList.remove("show");

    }, 2400);

}
function openModal(d) {

    $("domainForm").reset();

    $("editId").value = d?.id || "";

    $("modalTitle").textContent = d

        ? "Edit Domain"

        : "Add Domain";

    $("fDomain").value = d?.domain || "";

    $("fSource").value = d?.source || "";

    $("fProvider").value = d?.provider || "Unknown";

    $("fPriority").value = d?.priority || "Unknown";


    $("fPurchase").value = d?.purchase || "";

    $("fExpiry").value = d?.expiry || "";


    $("fStatus").value = d?.status || "Unknown";

    $("fRenewal").value = d?.renewal || "Unknown";

    $("fAuto").value = d?.auto || "Unknown";


    /* -------------------------------------
       Domain Cost and Currency
    ------------------------------------- */

    $("fCost").value = d?.cost ?? "";

    $("fCurrency").value = d?.currency || "";


    /* -------------------------------------
       Last Updated Date
    ------------------------------------- */

    $("fUpdated").value = iso(today);


    /* -------------------------------------
       Display Modal
    ------------------------------------- */

    $("modal").classList.add("show");

}
window.editDomain = (id) => {

    let d = domains.find(

        (x) => x.id === id

    );

    if (d) {

        openModal(d);

    }

};

window.deleteDomain = (id) => {

    if (confirm("Delete this domain record?")) {

        // Remove selected domain
        domains = domains.filter(

            (d) => d.id !== id

        );


        // Save updated domain records
        save();


        // Refresh available filters
        fillFilters();


        // Refresh dashboard and tables
        render();


        // Display confirmation notification
        toast("Domain deleted");

    }

};


$("domainForm").onsubmit = (e) => {

    // Prevent default browser form submission
    e.preventDefault();



    let id = $("editId").value;



    let d = {

        // Preserve existing record properties
        ...(
            domains.find(
                (x) => x.id === id
            ) || {}
        ),


        // Domain Record ID
        id: id || String(Date.now()),


        // Domain Name
        domain: $("fDomain")
            .value
            .trim()
            .toLowerCase(),


        // Project / Source
        source: $("fSource")
            .value
            .trim(),


        // Domain Provider
        provider: $("fProvider")
            .value
            .trim() || "Not set",


        // Domain Priority
        priority: $("fPriority").value,


        // Purchase Date
        purchase: $("fPurchase").value,


        // Expiry Date
        expiry: $("fExpiry").value,


        // Domain Status
        status: $("fStatus").value,


        // Renewal Status
        renewal: $("fRenewal").value,


        // Auto Renewal Status
        auto: $("fAuto").value,


        // Domain Cost
        cost: $("fCost").value === ""

            ? null

            : Number($("fCost").value),


        // Currency
        currency: $("fCurrency").value,


        // Last Updated Date
        updated: $("fUpdated").value

    };

    if (id) {

        // Update existing domain record
        domains = domains.map((x) =>

            x.id === id

                ? d

                : x

        );

    } else {

        // Add new domain record
        domains.push(d);

    }


    // Save domain records to local storage
    save();


    // Close domain management modal
    $("modal").classList.remove("show");


    // Refresh available filters
    fillFilters();


    // Refresh dashboard and tables
    render();


    // Display success notification
    toast(

        id

            ? "Domain updated"

            : "Domain added"

    );

};



$("addBtn").onclick = () => {

    openModal();

};



$("closeModal").onclick =
$("cancelModal").onclick = () => {

    $("modal").classList.remove("show");

};

