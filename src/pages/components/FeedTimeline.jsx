import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPosts } from "state";
import { getFeedPosts, getPostsByUser } from "../../services/mockApi";
import FeedPostCard from "./FeedPostCard";

const FeedTimeline = ({ userId, isProfile = false }) => {
  const dispatch = useDispatch();
  const posts = useSelector((state) => state.posts);

  const getPosts = async () => {
    const data = await getFeedPosts();
    dispatch(setPosts({ posts: data }));
  };

  const getUserPosts = async () => {
    const data = await getPostsByUser(userId);
    dispatch(setPosts({ posts: data }));
  };

  useEffect(() => {
    if (isProfile) {
      getUserPosts();
    } else {
      getPosts();
    }
  }, [isProfile, userId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {posts.map(
        ({
          _id,
          userId,
          firstName,
          lastName,
          description,
          location,
          picturePath,
          userPicturePath,
          likes,
          comments,
        }) => (
          <FeedPostCard
            key={_id}
            postId={_id}
            postUserId={userId}
            // Se pasa el autor real para decidir si se muestra el boton de borrar.
            name={`${firstName} ${lastName}`}
            description={description}
            location={location}
            picturePath={picturePath}
            userPicturePath={userPicturePath}
            likes={likes}
            comments={comments}
          />
        )
      )}
    </>
  );
};

export default FeedTimeline;
