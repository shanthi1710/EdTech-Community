export default `#graphql
    scalar Upload

    type User {
        id: ID!
        name: String!
        email: String!
        profileUrl: String!
    }
    type PostDetails {
        id: ID!
        userId: ID!
        contentURL: String
        caption: String
        textContent: String
        createdAt: String!
        updatedAt: String!

        likeCount: Int!
        commentCount: Int!

        likes: [Like!]!
        user: User!
    }

    type Post {
        id: ID!
        userId: ID!
        contentURL: String
        textContent: String
        caption: String
        createdAt: String!
        updatedAt: String!
    }

    type Follow {
        followerId: ID!
        followeeId: ID!
        createdAt: String!
    }

    type Comment {
        id: ID!
        postId: ID!
        userId: ID!
        comment: String!
        parentId: ID
        createdAt: String!
        updatedAt: String!
        user: User!               
        replies: [Comment!]!    
    }



    type Like {
        id: ID!
        postId: ID!
        userId: ID!
        createdAt: String!
    }


    type AuthPayload {
        token: String!
        user: User!
    }
    type PaginatedPosts {
        posts: [PostDetails!]!
        nextCursor: ID
    }
     
    # QUERIES
    type Query {
        me: User
        userData: String
        getMyPosts: [Post!]!
         
        getComments(postId: ID!): [Comment!]!

        getPostLikes(postId: ID!): Int!
        hasUserLiked(postId: ID!): Boolean!

        getFollowers(userId: ID!): [User!]!
        getFollowing(userId: ID!): [User!]!
        followerCount(userId: ID!): Int!
        followingCount(userId: ID!): Int!
        isFollowing(userId: ID!): Boolean!

        getMyFullPosts: [PostDetails!]!
        getAllPosts(cursor: ID, limit: Int = 5): PaginatedPosts!
        getPostById(id: ID!): Post

        getUserById(userId: ID!): User!
        getPostsByUser(userId: ID!): [PostDetails!]!

        getSavedPosts(userId: ID!): [PostDetails!]!

        searchPosts(query: String!): [PostDetails!]!

    }
    

    # MUTATIONS
    type Mutation {
        googleAuth(name: String!, email: String!): AuthPayload
        register(name: String!, email: String!, password: String!): AuthPayload
        login(email: String!, password: String!): AuthPayload

        forgotPassword(email: String!): String
        resetPassword(email: String!, otp: String!, newPassword: String!): String

        createPost(contentURL: String, textContent: String, caption: String): Post!
        updatePost(id: ID!, contentURL: String, textContent: String, caption: String): Post!
        deletePost(id: ID!): String!

        createComment(postId: ID!, comment: String!, parentId: ID): Comment!
        updateComment(id: ID!, comment: String!): Comment!
        deleteComment(id: ID!): String

        likePost(postId: ID!): PostDetails!
        unlikePost(postId: ID!): PostDetails!


        followUser(userId: ID!): String!
        unfollowUser(userId: ID!): String!

        uploadImage(file: Upload!): String!

        updateProfile(name: String, email: String, profileUrl: String): User!

        savePost(postId: ID!): String!
        unsavePost(postId: ID!): String!

         
    }

`;
