import express from 'express';
import ejs from 'ejs';
import path from 'path';
import { Octokit } from 'octokit';
import { get } from 'http';

const __dirname = path.resolve();
const app = express();
const PORT = process.env.PORT || 3000;
let data = {};

app.set('view engine', 'ejs');
app.use(express.static('public'));

// gets the github follower count of the specified user
async function getGithubFollowersCount(username) {
  const octokit = new Octokit();
  // gets the github follower count of the specified user
  try {
    const response = await octokit.request(`GET /users/${username}`, {
      username: username,
    });
    data.githubFollowers = response.data.followers;
  } catch (error) {
    console.error("Error fetching GitHub data:", error);
    data.githubFollowers = 0;
  }

  // gets the github profile image of the specified user
  try {
    const response = await octokit.request(`GET /users/${username}`, { username: username, });
    data.githubAvatar = response.data.avatar_url;
  } catch (error) {
    console.error("Error fetching GitHub avatar:", error);
    data.githubAvatar = '';
  }

  // get number of repos by the user
  try {
    const response = await octokit.request(`GET /users/${username}/`, { username: username, });
    console.log(response.data);
    data.githubReposCount = response.data.public_repos || 0;
  } catch (error) {
    console.error("Error fetching GitHub repos:", error);
    data.githubReposCount = 0;
  }
}

// gets the follower count of the dev.to profile
async function getDevFollowersCount(reqData = {}) {
  const initialUrl = 'https://dev.to/api/followers/users';

  const headerData = {
      'Content-Type': 'application/json',
      'api-key': reqData.apiKey || null, // Add your API key here if required (this will be in the get query params)
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  console.log("Header Data: ", headerData);
  
  let allResults = [],
      currentPageUrl = initialUrl,
      pageNumber = 1;

    while (true) {
        try {
            const response = await fetch(currentPageUrl, { method: 'GET', headers: headerData });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }            
            data.followers = await response.json();
        } catch (error) {
            console.error("Error fetching data:", error);
            break; // Exit the loop on error
        }

        // Get the image of the user
        const response = await fetch(`https://dev.to/api/profile_images/${reqData.username}`, { method: 'GET', headers: headerData });
        data.avatar = await response.json();

        // Get number of posts by the user
        const postsResponse = await fetch(`https://dev.to/api/articles?username=${reqData.username}`, { method: 'GET', headers: headerData });
        const postsData = await postsResponse.json();
        data.postsCount = postsData.length || 0;

        // Assuming the API returns an array of results in a 'results' property
        const currentResults = data.length || [];
        allResults = allResults.concat(currentResults);

        // Check the number of results on the current page
        if (currentResults.length >= 1 && currentResults.length <= 1000) {
            currentPageUrl = `${initialUrl.split('?')[0]}?page=${++pageNumber}&per_page=1000`;
            pageNumber++;
        } else {
            break; // Result count is outside the 1-1000 range, stop fetching
        }
    }
}
// getDevFollowersCount();
// console.log(data.githubFollowers);

app.get('/', (req, res) => {
  res.render('generator/index.ejs', { badge: null });
});

app.get('/cards', (req, res) => {
  const cardId = req.query.type;
  console.log("Data: ", req.query);
  
  // Dummy data for demonstration
  const card = { type: cardId };  

  switch (cardId) {
    case 'dev':
      getDevFollowersCount({ apiKey: req.query.apiKey, username: req.query.username }).then(() => {
        card.name = 'Dev Followers';
        card.logo = 'https://media2.dev.to/dynamic/image/quality=100/https://dev-to-uploads.s3.amazonaws.com/uploads/logos/resized_logo_UQww2soKuUsjaOGNB38o.png';
        card.avatar = data.avatar.profile_image_90 || '';
        card.followers = data.followers.length || 0;
        card.posts = data.postsCount || 0;
        
        card.style = {};
        card.style.container = "color: #92bcff; background-color: rgba(32, 0, 92, 1)";
        card.style.h1 = "letter-spacing:.05em; font-family: 'Gemunu Libre', sans-serif; font-size: 1.8rem; margin:0; color: #706288ff; text-shadow: 1px 1px 1px rgba(38, 38, 38, 0.8);";
        res.render('cards/card.ejs', { card });
        
      });
      break;
      case 'github':
      console.log(data);
      getGithubFollowersCount(req.query.username).then(() => {
        card.name = 'Github Followers';
        card.logo = 'https://cdn.pixabay.com/photo/2022/01/30/13/33/github-6980894_640.png';
        card.followers = data.githubFollowers || 0;
        card.avatar = data.githubAvatar || '';
        card.posts = data.githubReposCount || 0;

        console.log(card.posts);

        card.style = {};
        card.style.container = "color: #c3c3c3ff; background-color: rgba(38, 38, 38, 1)";
        card.style.h1 = "letter-spacing:.05em; font-family: 'Gemunu Libre', sans-serif; font-size: 1.8rem; margin:0; color: #808080ff; text-shadow: 1px 1px 1px rgba(38, 38, 38, 0.8);";
        res.render('cards/card.ejs', { card });
      });
      break;
    case 'facebook':
      card.name = 'Holiday Card';
      card.description = 'A festive card for the holiday season.';
      break;
    default:
      card.name = 'Generic Card';
      card.description = 'A generic digital card.';
  }
  // console.log(card.githubFollowers);
  // res.render('cards/card.ejs', { card });
  // res.json(card);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
