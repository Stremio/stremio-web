// Copyright (C) 2017-2023 Smart code 203358507

const Addons = require('./Addons');
const Board = require('./Board');
const Discover = require('./Discover');
const Library = require('./Library');
const Calendar = require('./Calendar').default;
const { default: Details } = require('./Details');
const NotFound = require('./NotFound');
const Search = require('./Search');
const { default: Settings } = require('./Settings');
const Player = require('./Player');
const Intro = require('./Intro');
const { default: UserProfiles } = require('./UserProfiles');
const { default: ManageProfiles } = require('./ManageProfiles');
const { default: Downloads } = require('./Downloads');
const { default: Downloaded } = require('./Details/Downloaded');

module.exports = {
    Addons,
    Board,
    Discover,
    Library,
    Calendar,
    Details,
    NotFound,
    Search,
    Settings,
    Player,
    Intro,
    UserProfiles,
    ManageProfiles,
    Downloads,
    Downloaded,
};
