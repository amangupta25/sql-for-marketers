// "Debug with AI" lesson, the Metabot practice flow and the "which AI, when" guide.
const DEBUG=[
{n:'It gives an error',when:'The query stops with a red message.',
 give:['The full query','The exact error text, copied, not described','Which database you use'],
 p:`My PostgreSQL query gives an error. Explain the cause in simple words, then fix it and change as little as possible.

Query:
SELECT u.name, SUM(o.amount) AS spent
FROM users AS u
JOIN orders AS o ON o.user_id = u.user_id
WHERE SUM(o.amount) >= 1000
GROUP BY u.user_id, u.name;

Error:
aggregate functions are not allowed in WHERE

What I want:
Names of customers who spent 1,000 or more in total.`,
 a:`WHERE runs before the rows are grouped, so the total doesn't exist yet. Conditions on a total go in HAVING, after GROUP BY. Remove the WHERE line and add: HAVING SUM(o.amount) >= 1000`,
 v:'This one is right. You can check it: you learned the same rule in the GROUP BY lesson.'},
{n:'It returns nothing',when:'No error, but zero rows, and you know there should be some.',
 give:['The full query','What you expected to see, and why','The real values in the columns you filter on'],
 p:`My query runs but returns zero rows. I expect some. Go through each filter and tell me which one could remove everything. Suggest a small test query for each, before you rewrite anything.

Query:
SELECT name, city
FROM users
WHERE city = 'mumbai'
  AND channel = 'Google';

Why I expect rows:
We run Google ads in Mumbai.

Values in the city column:
Mumbai, Bangalore, Delhi, Pune

Values in the channel column:
Instagram, Google, Referral, Facebook, Organic`,
 a:`The data has 'Mumbai' with a capital M, but your filter says 'mumbai'. Text must match exactly in PostgreSQL. To test it, run: SELECT DISTINCT city FROM users. Then change the filter to city = 'Mumbai'.`,
 v:'This one is right. SELECT DISTINCT is the fastest way to see how values are really spelled.'},
{n:'The number looks wrong',when:'It runs and gives a number, but it doesn\'t match what you trust. This is the dangerous one.',
 give:['The full query','The number you got and the number you trust','What one row means in each table'],
 p:`My query runs, but the total is too high. Find out why before you suggest a fix. Tell me how many rows each join creates per order.

Query:
SELECT SUM(o.amount) AS revenue
FROM orders AS o
JOIN events AS e ON e.user_id = o.user_id
WHERE e.event_name = 'view_menu';

I got: 38,733
Finance says: 28,595 for all orders, and everyone who ordered also viewed the menu.

One row in orders: one order.
One row in events: one action. A person can view the menu many times.

What I want:
Total revenue from people who viewed the menu.`,
 a:`The join repeats each order once for every menu view, so the amounts are counted more than once. Use SUM(DISTINCT o.amount) to remove the duplicates.`,
 v:'The reason is right, but the fix is wrong. SUM(DISTINCT amount) adds each different amount once, so two separate orders of 179 become one. Ask again: "Two orders can have the same amount. Fix it without DISTINCT."'}];
const AIWHEN=[
['Metabot, inside Metabase','You are already in Metabase. It can see your table and column names, so you skip that part of the brief.','Name the tables you want. It can\'t write queries with {{filters}}, so add those yourself.'],
['A general AI chat','You want something explained, a second opinion, or help with an error in any tool.','It can\'t see your database. Give it the tables and definitions, and never customer data.'],
['An assistant connected to your data','You have a bigger question that takes several queries, or you want to combine tools.','Results may be sent to the AI company, so your company must approve the connection first. Ask to see the SQL behind each number.'],
['No AI','You need one small filter, or you already have a query that works.','Changing one line yourself is often quicker than explaining it.']];
{
const at=LESSONS.findIndex(l=>l.id=='ai')+1;
LESSONS.splice(at,0,{id:'debug',t:'Debug with AI: when a query goes wrong',who:'You, on a normal Tuesday',ask:'"It worked yesterday. Why is it broken, and can AI fix it?"',dbg:1,
tasks:[{q:'This one gives an error. Show the names and total spend of customers who spent 1,000 rupees or more.',st:`SELECT u.name, SUM(o.amount) AS spent\nFROM users AS u\nJOIN orders AS o ON o.user_id = u.user_id\nWHERE SUM(o.amount) >= 1000\nGROUP BY u.user_id, u.name;`,h:'Move the condition on the total to a HAVING line after GROUP BY.',s:'SELECT u.name, SUM(o.amount) AS spent\nFROM users AS u\nJOIN orders AS o ON o.user_id = u.user_id\nGROUP BY u.user_id, u.name\nHAVING SUM(o.amount) >= 1000'},
{q:'This one returns nothing. Show the name and city of Mumbai users who came from Google.',st:`SELECT name, city\nFROM users\nWHERE city = 'mumbai'\n  AND channel = 'Google';`,h:'Run SELECT DISTINCT city FROM users to see how the city is really written.',s:"SELECT name, city\nFROM users\nWHERE city = 'Mumbai'\n  AND channel = 'Google'"},
{q:'This total is far too high. Get the correct revenue from people who viewed the menu.',st:`SELECT SUM(o.amount) AS revenue\nFROM orders AS o\nJOIN events AS e ON e.user_id = o.user_id\nWHERE e.event_name = 'view_menu';`,h:"Don't join to events at all. Keep orders WHERE user_id IN (SELECT user_id FROM events WHERE event_name = 'view_menu'). IN works like NOT IN, but keeps the people on the list.",s:"SELECT SUM(amount) AS revenue\nFROM orders\nWHERE user_id IN (SELECT user_id FROM events WHERE event_name = 'view_menu')"}],
quiz:['AI fixed your query and the error is gone. What do you do next?',['Send the number','Compare the result with a number you trust','Ask the AI if it is sure'],1,'No error only means the grammar is right. An AI will often say it is sure, so check against something outside the chat.']});
}
