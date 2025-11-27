DROP TABLE PhotoOfAlbum;
DROP TABLE TrailOfPost;
DROP TABLE Interacts;
DROP TABLE PostForHike;
DROP TABLE Interactions;
DROP TABLE ScenicTrail;
DROP TABLE Hike;
DROP TABLE Trail;
DROP TABLE Users;
DROP TABLE Post;
DROP TABLE PhotoAlbums;
DROP TABLE Photo;
DROP TABLE LocationDifficulty;
DROP TABLE TrailStats;
DROP TABLE Weather;
DROP TABLE HikeTime;
DROP TABLE AccountAge;

CREATE TABLE AccountAge (
    joinDate DATE PRIMARY KEY,
    ageOfAccount INT CHECK (ageOfAccount >= 0)
);

CREATE TABLE Users (
    email VARCHAR2(100) PRIMARY KEY,
    name VARCHAR2(50),
    username VARCHAR2(50) UNIQUE NOT NULL,
    passwordHash VARCHAR2(100) NOT NULL,
    pfpURL VARCHAR2(256),
    -- joinDate DATE NOT NULL,
    joinDate DATE DEFAULT SYSDATE
    -- FOREIGN KEY (joinDate) REFERENCES AccountAge(joinDate)
    --     ON DELETE CASCADE        -- If an AccountAge record is deleted, delete the associated user as well,
    --                              -- since joinDate cannot be NULL and the user's existence depends on that record.
);

CREATE TABLE Weather (
    weatherID INT PRIMARY KEY,
    temperature FLOAT,
    precipitation FLOAT,
    windSpeed FLOAT,
    humidity INT
);

CREATE TABLE LocationDifficulty (
    location VARCHAR2(256) PRIMARY KEY,
    difficulty VARCHAR2(20) CHECK (difficulty IN ('Easy', 'Moderate', 'Hard', 'Expert'))
);

CREATE TABLE TrailStats (
    length FLOAT CHECK (length >= 0),
    elevationGain INT,
    estimatedDuration INT CHECK (estimatedDuration >= 0),
    PRIMARY KEY (length, elevationGain)
);

CREATE TABLE Trail (
    name VARCHAR2(100),
    location VARCHAR2(256),
    trailID INT UNIQUE NOT NULL,
    length FLOAT CHECK (length >= 0),
    elevationGain INT,
    PRIMARY KEY (name, location),
    FOREIGN KEY (location) REFERENCES LocationDifficulty(location)
        ON DELETE CASCADE,          -- If a location is removed, delete its trails (location defines context).
    FOREIGN KEY (length, elevationGain) REFERENCES TrailStats(length, elevationGain)
        ON DELETE SET NULL          -- If stats are removed, keep trail but lose stat info.
);

CREATE TABLE HikeTime (
    startTime TIMESTAMP,
    endTime TIMESTAMP,
    duration FLOAT CHECK (duration >= 0),
    PRIMARY KEY (startTime, endTime)
);

CREATE TABLE Hike (
    hikeID INT PRIMARY KEY,
    startTime TIMESTAMP NOT NULL,
    endTime TIMESTAMP NOT NULL,
    distanceCovered FLOAT CHECK (distanceCovered >= 0),
    elevationGain INT,
    weatherID INT,
    name VARCHAR2(100),
    location VARCHAR2(256),
    FOREIGN KEY (weatherID) REFERENCES Weather(weatherID)
        ON DELETE SET NULL,         -- If weather data is deleted, keep hike but lose weather link.
    FOREIGN KEY (name, location) REFERENCES Trail(name, location)
        ON DELETE CASCADE,          -- If a trail is deleted, delete hikes on that trail (no longer valid).
    FOREIGN KEY (startTime, endTime) REFERENCES HikeTime(startTime, endTime)
        ON DELETE CASCADE           -- If a time record is deleted, remove the corresponding hike.
);

CREATE TABLE ScenicTrail (
    name VARCHAR2(100),
    location VARCHAR2(256),
    photogenicRating INT CHECK (photogenicRating BETWEEN 0 AND 5),
    bestSeason VARCHAR2(20) CHECK (bestSeason IN ('Spring', 'Summer', 'Fall', 'Winter')),
    popularViewpoints VARCHAR2(256),
    PRIMARY KEY (name, location),
    FOREIGN KEY (name, location) REFERENCES Trail(name, location)
        ON DELETE CASCADE          -- If a trail is deleted, delete scenic version too.
);

CREATE TABLE PhotoAlbums (
    photoAlbumID INT PRIMARY KEY,
    title VARCHAR2(100) DEFAULT 'Untitled Album',
    description VARCHAR2(500),
    timestamp TIMESTAMP NOT NULL
);

CREATE TABLE Post (
    postID INT PRIMARY KEY,
    title VARCHAR2(100) DEFAULT 'Untitled Post',
    content VARCHAR2(1000),
    visibility VARCHAR2(10) CHECK (visibility IN ('public', 'private')),
    photoAlbumID INT UNIQUE NOT NULL,
    FOREIGN KEY (photoAlbumID) REFERENCES PhotoAlbums(photoAlbumID)
        ON DELETE CASCADE          -- If album is deleted, delete associated post (depends on album).
);

CREATE TABLE Interactions (
    postID INT,
    interactionID INT,
    type VARCHAR2(20) CHECK (type IN ('comment', 'like', 'love', 'celebrate')),
    content VARCHAR2(1000),
    timestamp TIMESTAMP NOT NULL,
    PRIMARY KEY (postID, interactionID),
    FOREIGN KEY (postID) REFERENCES Post(postID)
        ON DELETE CASCADE          -- If post is deleted, delete all its interactions.
);

CREATE TABLE Photo (
    url VARCHAR2(256) PRIMARY KEY,
    caption VARCHAR2(100),
    geolocation VARCHAR2(200),
    timestamp TIMESTAMP NOT NULL
);

CREATE TABLE PostForHike (
    email VARCHAR2(100),
    hikeID INT,
    postID INT,
    PRIMARY KEY (email, hikeID, postID),
    FOREIGN KEY (email) REFERENCES Users(email)
        ON DELETE CASCADE,          -- If user is deleted, delete their hike posts.
    FOREIGN KEY (hikeID) REFERENCES Hike(hikeID)
        ON DELETE CASCADE,         -- If hike is deleted, remove linked post.
    FOREIGN KEY (postID) REFERENCES Post(postID)
        ON DELETE CASCADE          -- If post is deleted, remove this mapping.
);

CREATE TABLE Interacts (
    email VARCHAR2(100),
    postID INT,
    PRIMARY KEY (email, postID),
    FOREIGN KEY (email) REFERENCES Users(email)
        ON DELETE CASCADE,         -- If user is deleted, remove all their interactions.
    FOREIGN KEY (postID) REFERENCES Post(postID)
        ON DELETE CASCADE          -- If post is deleted, remove all related interactions.
);

CREATE TABLE TrailOfPost (
    postID INT,
    name VARCHAR2(100),
    location VARCHAR2(256),
    PRIMARY KEY (postID, name, location),
    FOREIGN KEY (postID) REFERENCES Post(postID)
        ON DELETE CASCADE,         -- If post is deleted, remove trail linkage.
    FOREIGN KEY (name, location) REFERENCES Trail(name, location)
        ON DELETE CASCADE          -- If trail is deleted, remove post-trail link.
);

CREATE TABLE PhotoOfAlbum (
    photoAlbumID INT,
    url VARCHAR2(256),
    PRIMARY KEY (photoAlbumID, url),
    FOREIGN KEY (photoAlbumID) REFERENCES PhotoAlbums(photoAlbumID)
        ON DELETE CASCADE,         -- If album is deleted, remove photo linkage.
    FOREIGN KEY (url) REFERENCES Photo(url)
        ON DELETE CASCADE          -- If photo is deleted, remove album linkage.
);

COMMIT;