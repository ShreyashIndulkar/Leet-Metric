document.addEventListener("DOMContentLoaded", function () {
  let usernameInput = document.getElementById("usernameInput");
  let searchButton = document.getElementById("searchButton");
  let progress = document.getElementById("progress");
  let progressEasy = document.getElementById("progress-easy");
  let progressMedium = document.getElementById("progress-medium");
  let progressHard = document.getElementById("progress-hard");
  let easyLabel = document.getElementById("easy-label");
  let mediumLabel = document.getElementById("medium-label");
  let hardLabel = document.getElementById("hard-label");
  let statsCards = document.querySelector(".stats-cards");

  function validateUser(username) {
    if (username.trim() == "") {
      alert("Username should not be empty");
      return false;
    }
    const regex = /^[a-zA-Z][a-zA-Z0-9_]{2,50}$/;
    const isMatching = regex.test(username);
    if (isMatching == false) {
      alert("Invalid Username");
    } else {
      progress.style.display = "flex";
    }
    return isMatching;
  }

  async function fetchUserDetails(username) {
    try {
      searchButton.textContent = "Searching...";
      searchButton.disabled = true;

      const proxyUrl = "https://cors-anywhere.herokuapp.com/";
      const targetUrl = "https://leetcode.com/graphql/";

      const myHeaders = new Headers();
      myHeaders.append("content-type", "application/json");

      const graphql = JSON.stringify({
        query:
          "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
        variables: { username: `${username}` },
      });
      const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: graphql,
      };

      const response = await fetch(proxyUrl + targetUrl, requestOptions);
      if (!response.ok) {
        throw new Error("Unable to fetch the User details");
      }
      const parsedData = await response.json();
      console.log(parsedData);
      displayUserData(parsedData);
    } catch (error) {
      statsCard.innerHTML = "<p>No data found</p>";
    } finally {
      searchButton.textContent = "Search";
      searchButton.disabled = false;
    }
  }

  function progressGraph(solved, total, label, circle) {
    const progressDegree = (solved / total) * 100;
    circle.style.setProperty("--progress-degree", `${progressDegree}%`);
    label.textContent = `${solved}/${total}`;
  }

  function displayUserData(parsedData) {
    //total
    const totalSolved =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
    const totalTotal = parsedData.data.allQuestionsCount[0].count;

    //essay
    const easySolved =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
    const easyTotal = parsedData.data.allQuestionsCount[1].count;
    //easyLabel.textContent = easySolved + "/" + easyTotal;
    progressGraph(easySolved, easyTotal, easyLabel, progressEasy);

    //medium
    const mediumSolved =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
    const mediumTotal = parsedData.data.allQuestionsCount[2].count;
    //mediumLabel.textContent = mediumSolved + "/" + mediumTotal;
    progressGraph(mediumSolved, mediumTotal, mediumLabel, progressMedium);

    //Hard
    const hardSolved =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;
    const hardTotal = parsedData.data.allQuestionsCount[3].count;
    //hardLabel.textContent = hardSolved + "/" + hardTotal;
    progressGraph(hardSolved, hardTotal, hardLabel, progressHard);

    //cards
    const cardsData = [
      {
        label: "Overall Submissions",
        value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions
      },
      {
        label: "Overall Easy Submissions",
        value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions
      },
      {
        label: "Overall Medium Submissions",
        value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions
      },
      {
        label: "Overall hard Submissions",
        value:parsedData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions
      },
    ];

    statsCards.innerHTML = cardsData.map(
        data => 
            `<div class = "cards">
            <h4>${data.label}</h4>
            <p>${data.value}</p>
            </div>`
    ).join("");
  }

  searchButton.addEventListener("click", function () {
    const username = usernameInput.value;
    if (validateUser(username)) {
      fetchUserDetails(username);
    }
  });
});
