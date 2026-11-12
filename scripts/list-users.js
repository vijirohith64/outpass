const d = require('./sqlite-dump.json');
console.log(d.users.map(u => ({ id: u.id, username: u.username, staffId: u.staffId, role: u.role, name: u.name })));

