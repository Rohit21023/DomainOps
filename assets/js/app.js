$("rawSearch").oninput = renderRaw;

$("importBtn").onclick = () => {
    $("fileInput").click();
};

$("fileInput").onchange = async (e) => {

    let f = e.target.files[0];

    if (!f) return;

    try {

        // Read and parse the imported JSON file
        let parsed = parseImport(
            JSON.parse(
                (await f.text()).replace(/^\uFEFF/, "")
            )
        );

        // Update application data
        rawRows = parsed.rows;
        domains = parsed.domains;
        importInfo = parsed.info;

        // Save application data
        save();

        // Store imported data in local storage
        try {

            localStorage.setItem(
                "domainops_import_v4",
                JSON.stringify({
                    rows: rawRows,
                    info: importInfo
                })
            );

        } catch (err) {

            toast("Storage full: export before closing.");

        }

        // Refresh filters and reset search fields
        fillFilters();

        $("tableSearch").value = "";
        $("rawSearch").value = "";

        $("clearFilters").click();

        // Refresh imported data and information
        renderRaw();
        showImportInfo();

        // Navigate to the appropriate page
        showPage(
            domains.length ? "overview" : "raw"
        );

        // Display success notification
        toast(
            "Loaded " + rawRows.length + " JSON rows"
        );

    } catch (err) {

        // Display import error
        alert("Import failed: " + err.message);

    } finally {

        // Reset file input
        e.target.value = "";

    }

};
$("exportBtn").onclick = () => {

    // Create JSON file
    let blob = new Blob(
        [
            JSON.stringify(
                domains.length ? domains : rawRows,
                null,
                2
            )
        ],
        {
            type: "application/json"
        }
    );

    // Create download link
    let a = document.createElement("a");

    a.href = URL.createObjectURL(blob);

    a.download = "domain-management-data.json";

    // Trigger file download
    a.click();

    // Release object URL
    URL.revokeObjectURL(a.href);

};
[
    "globalSearch",
    "sourceFilter",
    "providerFilter",
    "priorityFilter",
    "statusFilter",
    "dateFrom",
    "dateTo",
    "tableSearch",
    "tableSort"

].forEach((id) => {

    $(id).addEventListener("input", render);

});
$("clearFilters").onclick = () => {

    [
        "globalSearch",
        "sourceFilter",
        "providerFilter",
        "priorityFilter",
        "statusFilter",
        "dateFrom",
        "dateTo"

    ].forEach((id) => {

        $(id).value = "";

    });

    // Refresh dashboard
    render();

};
document.querySelectorAll(".nav button").forEach((b) => {

    b.onclick = () => {

        showPage(b.dataset.page);

    };

});
document.querySelectorAll("[data-goto]").forEach((b) => {

    b.onclick = () => {

        showPage(b.dataset.goto);

    };

});

fillFilters();

render();

renderRaw();

showImportInfo();