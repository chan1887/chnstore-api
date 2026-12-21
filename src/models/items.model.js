let items = [
  { id: 1, name: "Item One", completed: false },
  { id: 2, name: "Item Two", completed: true },
];
let nextId = 3;

function findAll() {
  return items;
}

function findById(id) {
  return items.find((item) => item.id === id) || null;
}

function create({ name, completed = false }) {
  const newItem = {
    id: nextId++,
    name,
    completed: Boolean(completed),
  };
  items.push(newItem);
  return newItem;
}

function update(id, data) {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  if (data.name !== undefined) {
    items[index].name = data.name;
  }
  if (data.completed !== undefined) {
    items[index].completed = Boolean(data.completed);
  }
  return items[index];
}

function remove(id) {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [deleted] = items.splice(index, 1);
  return deleted;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
