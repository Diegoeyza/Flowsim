add in the firebase console the authorized domain under authentication for when I deploy the app

App overview:
The app is conformed by a frontend in React+Vite with React Flow, coupled with firebase for user authentication. The backend is in Express JS and the database is Postgres.

Development instructions:
To start, go to /simulator and from there divide the terminal into 2, one for the backend and one for the frontend. Go to /backend and run npm reset-database (add your credentials in a .env in the backend first). In the other terminal go to /frontend, add a .env file with the firebase credentials and then run yarn install. After this, go back to /simulator on both terminals and run make backend in one and make frontend in the other.

App instructions:
1) Login with google to access all of the app features
2) After logging in, you may create a new project, there are no constraints in regards to the name and description
3) Inside a project, you may create elements and processes. The elements are the ones that will be used in every process
4) Enter to the elements page and create a few elements (you can also edit them by clicking on them)
5) After creating a few elements, go back to your project tab and create a process, this will take you to the Flow Editor
6) Inside the Flow Editor, you will have 2 menus, one in your left for adding components and using all of the tools provided by the editor, and one in the right, to edit the diferent components