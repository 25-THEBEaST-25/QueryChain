// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract QuerySystem {
    enum Status {
        Open,
        Resolved
    }

    struct Query {
        uint256 id;
        address creator;
        string queryText;
        uint256 createdAt;

        Status status;
        string answer;
        address resolver;
        uint256 resolvedAt;
    }

    uint256 private queryCount;

    address public owner;

    mapping(uint256 => Query) public queries;
    mapping(address => bool) public faculty;

    event QueryCreated(
        uint256 indexed id,
        address indexed creator,
        string queryText,
        uint256 timestamp
    );

    event QueryResolved(
        uint256 indexed id,
        address indexed resolver,
        string answer,
        uint256 timestamp
    );

    event FacultyAdded(address indexed account);
    event FacultyRemoved(address indexed account);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyFaculty() {
        require(
            msg.sender == owner || faculty[msg.sender],
            "Only faculty can resolve queries"
        );
        _;
    }

    constructor() {
        owner = msg.sender;

        // The deployer can immediately act as faculty for our demo.
        faculty[msg.sender] = true;
    }

    function createQuery(
        string memory _queryText
    ) public returns (uint256) {
        require(
            bytes(_queryText).length > 0,
            "Query cannot be empty"
        );

        queryCount++;

        queries[queryCount] = Query({
            id: queryCount,
            creator: msg.sender,
            queryText: _queryText,
            createdAt: block.timestamp,
            status: Status.Open,
            answer: "",
            resolver: address(0),
            resolvedAt: 0
        });

        emit QueryCreated(
            queryCount,
            msg.sender,
            _queryText,
            block.timestamp
        );

        return queryCount;
    }

    function resolveQuery(
        uint256 _id,
        string memory _answer
    ) public onlyFaculty {
        require(
            _id > 0 && _id <= queryCount,
            "Invalid query ID"
        );

        require(
            bytes(_answer).length > 0,
            "Answer cannot be empty"
        );

        require(
            queries[_id].status == Status.Open,
            "Query already resolved"
        );

        queries[_id].answer = _answer;
        queries[_id].resolver = msg.sender;
        queries[_id].resolvedAt = block.timestamp;
        queries[_id].status = Status.Resolved;

        emit QueryResolved(
            _id,
            msg.sender,
            _answer,
            block.timestamp
        );
    }

    function addFaculty(address _account) public onlyOwner {
        require(
            _account != address(0),
            "Invalid address"
        );

        faculty[_account] = true;

        emit FacultyAdded(_account);
    }

    function removeFaculty(address _account) public onlyOwner {
        faculty[_account] = false;

        emit FacultyRemoved(_account);
    }

    function getQuery(
        uint256 _id
    )
        public
        view
        returns (
            uint256 id,
            address creator,
            string memory queryText,
            uint256 createdAt,
            Status status,
            string memory answer,
            address resolver,
            uint256 resolvedAt
        )
    {
        require(
            _id > 0 && _id <= queryCount,
            "Query does not exist"
        );

        Query memory q = queries[_id];

        return (
            q.id,
            q.creator,
            q.queryText,
            q.createdAt,
            q.status,
            q.answer,
            q.resolver,
            q.resolvedAt
        );
    }

    function getQueryCount()
        public
        view
        returns (uint256)
    {
        return queryCount;
    }

    function isFaculty(
        address _account
    )
        public
        view
        returns (bool)
    {
        return _account == owner || faculty[_account];
    }
}