How to install your application and all dependencies

npm install


How to run your application on a server

My application is very simple to run on a server first on the terminal use: npm start
Then after go to your browser and type: http://localhost:3000



How to run any tests you have written for your software

I have not written any tests for my software. 



The API for your server application - all GET, POST, PATCH, etc endpoints, and what they each do

GET /api/news 
Fetches the latest tech articles from NewsData.io and returns array of article objects 

GET /api/saved
This gets all the saved articles from the Supabase saved articles table. Orders them by saved date as well.  

POST /api/saved
Saves a new article to the Supabase saved_articles table. returns the inserted article. 





A clear set of expectations around known bugs and a road-map for future development.

NewsData which is the news API only allows for 200 free requests a day which is fine in the short term but can be a isssue. 
There is also a issue with duplicates on the saved tab which would be a top priority.
The formatting is also buggy in some areas. 
