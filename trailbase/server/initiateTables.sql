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
    timestamp TIMESTAMP DEFAULT SYSDATE NOT NULL,
    email VARCHAR2(100),
    PRIMARY KEY (postID, interactionID),
    FOREIGN KEY (postID) REFERENCES Post(postID) ON DELETE CASCADE, -- If post is deleted, delete all its interactions.
    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE   -- If user is deleted, delete all its interactions.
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

INSERT INTO AccountAge VALUES (DATE '2020-01-15', 5);
INSERT INTO AccountAge VALUES (DATE '2022-05-20', 3);
INSERT INTO AccountAge VALUES (DATE '2023-08-01', 2);
INSERT INTO AccountAge VALUES (DATE '2024-02-12', 1);
INSERT INTO AccountAge VALUES (DATE '2025-01-10', 0);

INSERT INTO Users VALUES ('dhweya@gmail.com', 'Dhweya Modi', 'dhweya', 'hash123', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg', DATE '2020-01-15');
INSERT INTO Users VALUES ('alonso@gmail.com', 'Alonso Bastidas', 'alonso', 'hash234', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg', DATE '2022-05-20');
INSERT INTO Users VALUES ('david@gmail.com', 'David Liu', 'david', 'hash345', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg', DATE '2023-08-01');
INSERT INTO Users VALUES ('sarah@gmail.com', 'Sarah Lee', 'sarahl', 'hash456', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg', DATE '2024-02-12');
INSERT INTO Users VALUES ('emma@gmail.com', 'Emma Wong', 'emmaw', 'hash567', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg', DATE '2025-01-10');

INSERT INTO Weather VALUES (1, 18.5, 0.0, 5.2, 60);
INSERT INTO Weather VALUES (2, 25.1, 0.0, 3.1, 55);
INSERT INTO Weather VALUES (3, 10.2, 5.0, 12.3, 80);
INSERT INTO Weather VALUES (4, 15.8, 0.2, 6.5, 70);
INSERT INTO Weather VALUES (5, 28.4, 0.0, 2.0, 40);

INSERT INTO LocationDifficulty VALUES ('Banff', 'Hard');
INSERT INTO LocationDifficulty VALUES ('Whistler', 'Moderate');
INSERT INTO LocationDifficulty VALUES ('Lynn Canyon', 'Easy');
INSERT INTO LocationDifficulty VALUES ('Squamish', 'Hard');
INSERT INTO LocationDifficulty VALUES ('Grouse Mountain', 'Expert');

INSERT INTO TrailStats VALUES (5.0, 200, 90);
INSERT INTO TrailStats VALUES (8.5, 400, 150);
INSERT INTO TrailStats VALUES (12.0, 800, 240);
INSERT INTO TrailStats VALUES (3.5, 100, 60);
INSERT INTO TrailStats VALUES (15.0, 1000, 300);

INSERT INTO Trail VALUES ('Johnston Canyon', 'Banff', 101, 5.0, 200);
INSERT INTO Trail VALUES ('Sea to Sky', 'Whistler', 102, 8.5, 400);
INSERT INTO Trail VALUES ('Twin Falls', 'Lynn Canyon', 103, 3.5, 100);
INSERT INTO Trail VALUES ('Stawamus Chief', 'Squamish', 104, 12.0, 800);
INSERT INTO Trail VALUES ('Grouse Grind', 'Grouse Mountain', 105, 15.0, 1000);

INSERT INTO HikeTime VALUES (TIMESTAMP '2025-01-05 08:00:00', TIMESTAMP '2025-01-05 10:00:00', 2.0);
INSERT INTO HikeTime VALUES (TIMESTAMP '2025-01-15 08:30:00', TIMESTAMP '2025-01-15 10:15:00', 1.75);
INSERT INTO HikeTime VALUES (TIMESTAMP '2025-03-10 09:00:00', TIMESTAMP '2025-03-10 12:30:00', 3.5);
INSERT INTO HikeTime VALUES (TIMESTAMP '2025-05-02 07:30:00', TIMESTAMP '2025-05-02 10:00:00', 2.5);
INSERT INTO HikeTime VALUES (TIMESTAMP '2025-07-14 06:00:00', TIMESTAMP '2025-07-14 11:00:00', 5.0);
INSERT INTO HikeTime VALUES (TIMESTAMP '2025-09-01 08:15:00', TIMESTAMP '2025-09-01 12:15:00', 4.0);

INSERT INTO Hike VALUES (1, TIMESTAMP '2025-01-05 08:00:00', TIMESTAMP '2025-01-05 10:00:00', 5.0, 200, 1, 'Johnston Canyon', 'Banff');
INSERT INTO Hike VALUES (2, TIMESTAMP '2025-01-15 08:30:00', TIMESTAMP '2025-01-15 10:15:00', 5.2, 210, 1, 'Johnston Canyon', 'Banff');
INSERT INTO Hike VALUES (3, TIMESTAMP '2025-03-10 09:00:00', TIMESTAMP '2025-03-10 12:30:00', 8.5, 400, 2, 'Sea to Sky', 'Whistler');
INSERT INTO Hike VALUES (4, TIMESTAMP '2025-05-02 07:30:00', TIMESTAMP '2025-05-02 10:00:00', 3.5, 100, 3, 'Twin Falls', 'Lynn Canyon');
INSERT INTO Hike VALUES (5, TIMESTAMP '2025-07-14 06:00:00', TIMESTAMP '2025-07-14 11:00:00', 12.0, 800, 4, 'Stawamus Chief', 'Squamish');
INSERT INTO Hike VALUES (6, TIMESTAMP '2025-09-01 08:15:00', TIMESTAMP '2025-09-01 12:15:00', 15.0, 1000, 5, 'Grouse Grind', 'Grouse Mountain');

INSERT INTO PhotoAlbums VALUES (1, 'Winter Hikes', 'Snowy adventures in Banff', TIMESTAMP '2025-01-05 10:30:00');
INSERT INTO PhotoAlbums VALUES (2, 'More Winter Hikes', 'Second hike in Banff', TIMESTAMP '2025-01-15 11:00:00');
INSERT INTO PhotoAlbums VALUES (3, 'Spring Trails', 'Whistler in bloom', TIMESTAMP '2025-03-10 13:00:00');
INSERT INTO PhotoAlbums VALUES (4, 'Lynn Canyon Memories', 'Sunny hike with friends', TIMESTAMP '2025-05-02 11:00:00');
INSERT INTO PhotoAlbums VALUES (5, 'Squamish Summit', 'Challenging but worth it!', TIMESTAMP '2025-07-14 12:00:00');
INSERT INTO PhotoAlbums VALUES (6, 'Grouse Grind Grindset', 'Conquered the beast', TIMESTAMP '2025-09-01 13:00:00');

INSERT INTO Photo VALUES ('photo1.jpg', 'Frozen waterfall', 'Banff', TIMESTAMP '2025-01-05 09:00:00');
INSERT INTO Photo VALUES ('photo1b.jpg', 'Frozen waterfall close-up', 'Banff', TIMESTAMP '2025-01-15 09:30:00');
INSERT INTO Photo VALUES ('photo2.jpg', 'Summit view', 'Whistler', TIMESTAMP '2025-03-10 11:30:00');
INSERT INTO Photo VALUES ('photo3.jpg', 'Bridge crossing', 'Lynn Canyon', TIMESTAMP '2025-05-02 09:00:00');
INSERT INTO Photo VALUES ('photo4.jpg', 'Mountain panorama', 'Squamish', TIMESTAMP '2025-07-14 10:00:00');
INSERT INTO Photo VALUES ('photo5.jpg', 'Final stairs', 'Grouse Mountain', TIMESTAMP '2025-09-01 11:30:00');

INSERT INTO Post VALUES (1, 'Banff Hike', 'Amazing frozen waterfalls!', 'public', 1);
INSERT INTO Post VALUES (2, 'Second Banff Adventure', 'Beautiful winter scenery on hike 2', 'public', 2);
INSERT INTO Post VALUES (3, 'Whistler Views', 'So peaceful this spring.', 'public', 3);
INSERT INTO Post VALUES (4, 'Canyon Fun', 'Loved the suspension bridge.', 'public', 4);
INSERT INTO Post VALUES (5, 'Chief Summit', 'My toughest hike yet!', 'private', 5);
INSERT INTO Post VALUES (6, 'Grind Done!', 'Legs on fire but worth it.', 'public', 6);

INSERT INTO ScenicTrail VALUES ('Johnston Canyon', 'Banff', 5, 'Winter', 'Frozen waterfalls');
INSERT INTO ScenicTrail VALUES ('Sea to Sky', 'Whistler', 4, 'Spring', 'Mountain blooms');
INSERT INTO ScenicTrail VALUES ('Twin Falls', 'Lynn Canyon', 3, 'Summer', 'Waterfall views');
INSERT INTO ScenicTrail VALUES ('Stawamus Chief', 'Squamish', 5, 'Summer', 'Summit cliffs');
INSERT INTO ScenicTrail VALUES ('Grouse Grind', 'Grouse Mountain', 4, 'Fall', 'City overlook');

INSERT INTO Interactions VALUES (1, 1, 'comment', 'Looks amazing!', TIMESTAMP '2025-01-05 11:00:00', 'alonso@gmail.com');
INSERT INTO Interactions VALUES (1, 2, 'like', NULL, TIMESTAMP '2025-01-05 11:01:00', 'david@gmail.com');
INSERT INTO Interactions VALUES (2, 1, 'comment', 'Great second post!', TIMESTAMP '2025-01-15 12:00:00', 'emma@gmail.com');
INSERT INTO Interactions VALUES (2, 2, 'love', NULL, TIMESTAMP '2025-01-15 12:05:00', 'sarah@gmail.com');
INSERT INTO Interactions VALUES (3, 1, 'love', NULL, TIMESTAMP '2025-03-10 14:00:00', 'dhweya@gmail.com');
INSERT INTO Interactions VALUES (4, 1, 'comment', 'Been there too!', TIMESTAMP '2025-05-02 12:00:00', 'dhweya@gmail.com');
INSERT INTO Interactions VALUES (5, 1, 'celebrate', NULL, TIMESTAMP '2025-07-14 13:00:00', 'david@gmail.com');
INSERT INTO Interactions VALUES (6, 1, 'like', NULL, TIMESTAMP '2025-09-01 14:00:00', 'alonso@gmail.com');

INSERT INTO PostForHike VALUES ('dhweya@gmail.com', 1, 1);
INSERT INTO PostForHike VALUES ('dhweya@gmail.com', 2, 2);
INSERT INTO PostForHike VALUES ('alonso@gmail.com', 3, 3);
INSERT INTO PostForHike VALUES ('david@gmail.com', 4, 4);
INSERT INTO PostForHike VALUES ('sarah@gmail.com', 5, 5);
INSERT INTO PostForHike VALUES ('emma@gmail.com', 6, 6);

INSERT INTO Interacts VALUES ('alonso@gmail.com', 1);
INSERT INTO Interacts VALUES ('david@gmail.com', 1);
INSERT INTO Interacts VALUES ('emma@gmail.com', 2);
INSERT INTO Interacts VALUES ('sarah@gmail.com', 3);
INSERT INTO Interacts VALUES ('dhweya@gmail.com', 5);

INSERT INTO TrailOfPost VALUES (1, 'Johnston Canyon', 'Banff');
INSERT INTO TrailOfPost VALUES (2, 'Johnston Canyon', 'Banff');
INSERT INTO TrailOfPost VALUES (3, 'Sea to Sky', 'Whistler');
INSERT INTO TrailOfPost VALUES (4, 'Twin Falls', 'Lynn Canyon');
INSERT INTO TrailOfPost VALUES (5, 'Stawamus Chief', 'Squamish');
INSERT INTO TrailOfPost VALUES (6, 'Grouse Grind', 'Grouse Mountain');

INSERT INTO PhotoOfAlbum VALUES (1, 'photo1.jpg');
INSERT INTO PhotoOfAlbum VALUES (2, 'photo1b.jpg');
INSERT INTO PhotoOfAlbum VALUES (3, 'photo2.jpg');
INSERT INTO PhotoOfAlbum VALUES (4, 'photo3.jpg');
INSERT INTO PhotoOfAlbum VALUES (5, 'photo4.jpg');
INSERT INTO PhotoOfAlbum VALUES (6, 'photo5.jpg');

-- giving Alonso a second post so he becomes a power user, edge case for power user. 
INSERT INTO PhotoAlbums VALUES (7, 'Alonso Album', 'Alonso second post album', TIMESTAMP '2025-02-01 10:00:00');
INSERT INTO Photo VALUES ('photo6.jpg', 'Alonso summit', 'Grouse Mountain', TIMESTAMP '2025-02-01 09:30:00');
INSERT INTO PhotoOfAlbum VALUES (7, 'photo6.jpg');
INSERT INTO Post VALUES (7, 'Alonso Extra Post', 'Another great hike!', 'public', 7);
-- mapping Alonso's new post to an existing hike (hikeID 6 -> Grouse Grind).
INSERT INTO PostForHike VALUES ('alonso@gmail.com', 6, 7);
INSERT INTO TrailOfPost VALUES (7, 'Grouse Grind', 'Grouse Mountain');
-- small interaction for the new post, extra dml. 
INSERT INTO Interactions VALUES (7, 1, 'like', NULL, TIMESTAMP '2025-02-01 11:00:00', 'dhweya@gmail.com');
INSERT INTO Interacts VALUES ('dhweya@gmail.com', 7);

--Division Query a Completionist, and one that missing one trail
INSERT INTO Users VALUES ('jane@gmail.com', 'Jane Doe', 'jane123', 'hashedpass123', NULL,  TIMESTAMP '2025-01-05 10:30:00');

--Jane
INSERT INTO PhotoAlbums VALUES (301, 'Album 301', 'Jane album 301', TIMESTAMP '2025-01-05 10:30:00');
INSERT INTO PhotoAlbums VALUES (302, 'Album 302', 'Jane album 302', TIMESTAMP '2025-01-05 10:30:00');
INSERT INTO PhotoAlbums VALUES (303, 'Album 303', 'Jane album 303', TIMESTAMP '2025-01-05 10:30:00');
INSERT INTO PhotoAlbums VALUES (304, 'Album 304', 'Jane album 304', TIMESTAMP '2025-01-05 10:30:00');


INSERT INTO Post VALUES (401, 'Grouse Grind', 'Nice climb', 'public', 301);
INSERT INTO PostForHike VALUES ('jane@gmail.com', 6, 401);
INSERT INTO TrailOfPost VALUES (401, 'Grouse Grind', 'Grouse Mountain');

INSERT INTO Post VALUES (402, 'Sea to Sky', 'Beautiful!', 'public', 302);
INSERT INTO PostForHike VALUES ('jane@gmail.com', 4, 402);
INSERT INTO TrailOfPost VALUES (402, 'Sea to Sky', 'Whistler');

INSERT INTO Post VALUES (403, 'Twin Falls', 'Cool trail', 'public', 303);
INSERT INTO PostForHike VALUES ('jane@gmail.com', 3, 403);
INSERT INTO TrailOfPost VALUES (403, 'Twin Falls', 'Lynn Canyon');

INSERT INTO Post VALUES (404, 'Johnston Canyon', 'Awesome!', 'public', 304);
INSERT INTO PostForHike VALUES ('jane@gmail.com', 1, 404);
INSERT INTO TrailOfPost VALUES (404, 'Johnston Canyon', 'Banff');

COMMIT;