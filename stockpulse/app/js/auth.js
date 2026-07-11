// Demo authentication: stored entirely in localStorage. See docs/AUTH.md for how to
// swap this for real Clerk / Firebase Auth in production.

const Auth = (() => {
  const USER_KEY = "stockpulse_user";
  const DB_KEY = "stockpulse_users";

  function usersDb() {
    try { return JSON.parse(localStorage.getItem(DB_KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveDb(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }

  function currentUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch (e) { return null; }
  }

  function signOut() {
    localStorage.removeItem(USER_KEY);
  }

  function signUp(name, email, password) {
    const db = usersDb();
    db[email] = { name, password };
    saveDb(db);
    localStorage.setItem(USER_KEY, JSON.stringify({ name, email }));
    return { name, email };
  }

  function signIn(email, password) {
    const db = usersDb();
    const record = db[email];
    if (!record || record.password !== password) return null;
    localStorage.setItem(USER_KEY, JSON.stringify({ name: record.name, email }));
    return { name: record.name, email };
  }

  return { currentUser, signOut, signUp, signIn };
})();
