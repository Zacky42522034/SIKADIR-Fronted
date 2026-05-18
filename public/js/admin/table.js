export function renderTable(data) {
  const tableBody = document.getElementById("tableBody");
  const skeleton = document.getElementById("tableSkeleton");
  const noResults = document.getElementById("noResults");
  const tableInfo = document.getElementById("tableInfo");

  if (!tableBody || !skeleton || !noResults || !tableInfo) return;

  // hide skeleton, show table
  skeleton.style.display = "none";
  tableBody.classList.remove("hidden");

  tableBody.innerHTML = "";

  if (!data || data.length === 0) {
    noResults.classList.remove("hidden");
    tableInfo.textContent = "No data found";
    return;
  }

  noResults.classList.add("hidden");

  tableInfo.textContent = `Menampilkan ${data.length} data`;

  tableBody.innerHTML = data
    .map((tx) => {
      const statusClass =
        tx.status === "hadir"
          ? "bg-green-100 text-green-700"
          : tx.status === "pending"
            ? "bg-yellow-100 text-yellow-700"
            : tx.status === "izin"
              ? "bg-blue-100 text-blue-700"
              : tx.status === "sakit"
                ? "bg-red-100 text-red-700"
                : "bg-gray-100 text-gray-700";

      return `
      <tr class="hover:bg-gray-50 transition-colors duration-150 align-top">

        <td class="py-3 px-3 font-medium text-gray-800 break-words">
          ${tx.customer}
        </td>

        <td class="py-3 px-3 text-gray-500 break-words">
          ${tx.date}
        </td>

        <td class="py-3 px-3 text-gray-500 break-words max-w-[180px]">
          ${tx.location || "-"}
        </td>

        <td class="py-3 px-3 text-center">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusClass}">
            ${tx.status}
          </span>
        </td>

      </tr>
    `;
    })
    .join("");
}
