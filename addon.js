let editing = null;
document.getElementById("clear")?.remove();
const saveBtn = document.querySelector("#f button");
const cancelBtn = document.createElement("button");
cancelBtn.type = "button";
cancelBtn.textContent = "Cancel edit";
cancelBtn.hidden = true;
saveBtn.after(" ", cancelBtn);

function backup() {
  const q = v => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  const lines = ["Name,Amount,Split,Shiva,Babu"].concat(data.map(d =>
    [q(d.name), show(d.amount), d.split, show(d.shiva), show(d.babu)].join(",")));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  a.download = "backup-" + new Date().toISOString().replace(/[:.]/g, "-") + ".csv";
  a.click();
}

function stopEdit() {
  editing = null;
  last = null;
  $("f").reset();
  calc();
  saveBtn.textContent = "Save entry";
  cancelBtn.hidden = true;
}
cancelBtn.onclick = stopEdit;

function startEdit(d) {
  editing = d;
  $("name").value = d.name;
  $("amount").value = show(d.amount);
  $("split").value = d.split;
  calc();
  $("shiva").value = show(d.shiva);
  $("babu").value = show(d.babu);
  last = d.split === "no" ? "shiva" : null;
  saveBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
  $("f").scrollIntoView();
}

const baseRender = render;
render = function () {
  baseRender();
  [...$("rows").rows].forEach((tr, i) => {
    const d = data[i];
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => startEdit(d);
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = () => {
      if (!confirm("Delete " + d.name + "?")) return;
      backup();
      data.splice(data.indexOf(d), 1);
      save();
      if (editing === d) stopEdit();
      render();
    };
    tr.cells[5].replaceChildren(edit, " ", del);
  });
};

const addEntry = $("f").onsubmit;
$("f").onsubmit = e => {
  if (!editing) return addEntry(e);
  e.preventDefault();
  calc(last);
  const amount = paise($("amount").value);
  const shiva = paise($("shiva").value);
  const babu = paise($("babu").value);
  if (shiva < 0 || babu < 0 || shiva + babu !== amount) {
    alert("Shiva + Babu must equal the amount.");
    return;
  }
  if (!confirm("Save changes to " + editing.name + "?")) return;
  backup();
  data[data.indexOf(editing)] = { name: $("name").value.trim(), amount, split: $("split").value, shiva, babu };
  save();
  stopEdit();
  render();
};
render();
