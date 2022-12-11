// //从preload.js获得
// const { userDb, dataDb } = window
import Dexie from "dexie"

const userDb = new Dexie("User")

const snippetDb = new Dexie("Snippets")

userDb.version(6).stores({
  lang: "&id,value",
  updater: "&id,type,pre_version,after_update_hint",
  scriptEditor: "&id,tab,softTab,itemDB,itemComboDB",
})

snippetDb.version(2).stores({
  bonus: "++&id,meta,caption,value,score,from",
  snippets: "++&id,caption,value,score",
  keywords: "++&id,caption,value,score",
})

//
// var db = new Dexie("FriendsAndPetsDatabase");

// db.version(1).stores({
//     friends: "++id,name,age,sex"
// });

// db.version(2).stores({
//     friends: "++id,name,birthdate,sex"
// }).upgrade (trans => {
//     var YEAR = 365 * 24 * 60 * 60 * 1000;
//     return trans.friends.toCollection().modify (friend => {
//         friend.birthdate = new Date(Date.now() - (friend.age * YEAR));
//         delete friend.age;
//     });
// });

// var db = new Dexie("FriendsAndPetsDatabase")
// db.version(1).stores({
//   users: "++id, name, &username, *email, address.city",
//   relations: "++, userId1, userId2, [userId1+userId2], relation",
// })
// db.open().catch(function (e) {
//   console.error("Open failed: " + e.stack)
// })

// db.transaction("rw", db.users, function () {
//   db.users.add({
//     name: "Zlatan",
//     username: "ibra",
//     email: ["zlatan@ibrahimovic.se", "zlatan.ibrahimovic@gmail.com"],
//     address: {
//       city: "Malmö",
//       country: "Sweden",
//     },
//   })

//   db.users
//     .where("email")
//     .startsWith("zlatan")
//     .or("address.city")
//     .anyOf(["Malmö", "Stockholm", "Barcelona"])
//     .each(function (user) {
//       console.log("Found user: " + user.name)
//     })
// }).catch(function (e) {
//   console.error(e.stack)
// })

export { userDb, snippetDb }
