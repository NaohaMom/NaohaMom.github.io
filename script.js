const GITHUB_USER = "NaohaMom";

const fallbackProfile = {
  login: "NaohaMom",
  name: "나오하맘",
  avatar_url: "https://avatars.githubusercontent.com/u/37527194?v=4",
  html_url: "https://github.com/NaohaMom",
  public_repos: 2,
  followers: 4,
  following: 5,
  created_at: "2018-03-19T04:57:52Z",
};

const fallbackRepos = [
  {
    name: "Photon_games",
    description: "Photon_games",
    html_url: "https://github.com/NaohaMom/Photon_games",
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    pushed_at: "2025-12-15T13:33:45Z",
    updated_at: "2025-12-15T13:28:13Z",
  },
  {
    name: "Weather",
    description: "TypeScript 기반 날씨 프로젝트",
    html_url: "https://github.com/NaohaMom/Weather",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    pushed_at: "2025-09-26T09:41:13Z",
    updated_at: "2025-09-26T09:41:16Z",
  },
];

const elements = {
  avatar: document.querySelector("#avatar"),
  repoCount: document.querySelector("#repo-count"),
  followersCount: document.querySelector("#followers-count"),
  joinedYear: document.querySelector("#joined-year"),
  githubLink: document.querySelector("#github-link"),
  allReposLink: document.querySelector("#all-repos-link"),
  footerGithubLink: document.querySelector("#footer-github-link"),
  footerName: document.querySelector("#footer-name"),
  profileStatus: document.querySelector("#profile-status"),
  repoGrid: document.querySelector("#repo-grid"),
};

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.json();
}

function yearFromDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "2018" : String(date.getFullYear());
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "최근 업데이트";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function hydrateProfile(profile) {
  const displayName = profile.name || profile.login || fallbackProfile.name;
  const profileUrl = profile.html_url || fallbackProfile.html_url;
  const repoUrl = `${profileUrl}?tab=repositories`;

  document.title = `${displayName} | GitHub Portfolio`;
  elements.avatar.src = profile.avatar_url || fallbackProfile.avatar_url;
  elements.avatar.alt = `${displayName} GitHub 프로필 이미지`;
  elements.repoCount.textContent = profile.public_repos ?? fallbackProfile.public_repos;
  elements.followersCount.textContent = profile.followers ?? fallbackProfile.followers;
  elements.joinedYear.textContent = yearFromDate(profile.created_at);
  elements.githubLink.href = profileUrl;
  elements.allReposLink.href = repoUrl;
  elements.footerGithubLink.href = profileUrl;
  elements.footerName.textContent = displayName;
}

function languageLabel(language) {
  return language || "Project";
}

function repoDescription(repo) {
  const name = repo.name.toLowerCase();
  const description = repo.description?.trim();

  if (name === "weather") {
    return "TypeScript로 날씨 정보를 다루는 웹 프로젝트입니다.";
  }

  if (name.includes("photon")) {
    return "게임 아이디어와 Photon 기반 실험을 담아갈 수 있는 저장소입니다.";
  }

  if (description && description !== repo.name) {
    return description;
  }

  return "아직 설명이 비어 있는 저장소입니다. 이름과 커밋의 흐름으로 다음 이야기를 채워갈 수 있습니다.";
}

function renderRepos(repos) {
  const sortedRepos = [...repos]
    .sort((a, b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at))
    .slice(0, 6);

  elements.repoGrid.innerHTML = "";

  for (const repo of sortedRepos) {
    const card = document.createElement("article");
    card.className = "repo-card";

    const meta = document.createElement("div");
    meta.className = "repo-meta";

    for (const value of [
      languageLabel(repo.language),
      `Stars ${repo.stargazers_count ?? 0}`,
      `Forks ${repo.forks_count ?? 0}`,
    ]) {
      const pill = document.createElement("span");
      pill.textContent = value;
      meta.append(pill);
    }

    const title = document.createElement("h3");
    title.textContent = repo.name;

    const description = document.createElement("p");
    description.textContent = repoDescription(repo);

    const footer = document.createElement("div");
    footer.className = "repo-footer";

    const updated = document.createElement("span");
    updated.textContent = formatDate(repo.pushed_at || repo.updated_at);

    const link = document.createElement("a");
    link.href = repo.html_url;
    link.textContent = "저장소 열기";
    link.setAttribute("aria-label", `${repo.name} GitHub 저장소 열기`);

    footer.append(updated, link);
    card.append(meta, title, description, footer);
    elements.repoGrid.append(card);
  }
}

async function initialize() {
  try {
    const [profile, repos] = await Promise.all([
      fetchJson(`https://api.github.com/users/${GITHUB_USER}`),
      fetchJson(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`),
    ]);

    hydrateProfile(profile);
    renderRepos(repos.length ? repos : fallbackRepos);
    elements.profileStatus.textContent = "GitHub 공개 프로필 연결됨";
  } catch (error) {
    hydrateProfile(fallbackProfile);
    renderRepos(fallbackRepos);
    elements.profileStatus.textContent = "GitHub 기본 정보 표시 중";
    console.warn(error);
  }
}

initialize();
