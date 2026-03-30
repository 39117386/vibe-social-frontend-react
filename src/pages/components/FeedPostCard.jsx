import {
  ChatBubbleOutlineOutlined,
  DeleteOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined,
  ShareOutlined,
} from "@mui/icons-material";
import { Box, Divider, IconButton, Typography, useTheme } from "@mui/material";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPost, setPosts } from "state";
import { getAssetUrl } from "../../config";
import { deletePost, togglePostLike } from "../../services/mockApi";
import ConnectionCard from "ui/ConnectionCard";
import PanelShell from "ui/PanelShell";
import SplitLayout from "ui/SplitLayout";

const FeedPostCard = ({
  postId,
  postUserId,
  name,
  description,
  location,
  picturePath,
  userPicturePath,
  likes,
  comments,
}) => {
  const [isComments, setIsComments] = useState(false);
  const dispatch = useDispatch();
  const loggedInUserId = useSelector((state) => state.user._id);
  const isLiked = Boolean(likes[loggedInUserId]);
  const likeCount = Object.keys(likes).length;
  const isOwner = loggedInUserId === postUserId;

  const { palette } = useTheme();
  const main = palette.neutral.main;
  const primary = palette.primary.main;

  const patchLike = async () => {
    const updatedPost = await togglePostLike({
      postId,
      userId: loggedInUserId,
    });
    dispatch(setPost({ post: updatedPost }));
  };

  const handleDeletePost = async () => {
    const updatedPosts = await deletePost({
      postId,
      userId: loggedInUserId,
    });

    // Reemplaza la lista completa para que el post desaparezca enseguida.
    dispatch(setPosts({ posts: updatedPosts }));
  };

  return (
    <PanelShell m="2rem 0">
      <ConnectionCard
        friendId={postUserId}
        name={name}
        subtitle={location}
        userPicturePath={userPicturePath}
      />
      <Typography color={main} sx={{ mt: "1rem" }}>
        {description}
      </Typography>
      {picturePath && (
        <img
          width="100%"
          height="auto"
          alt="post"
          style={{ borderRadius: "0.75rem", marginTop: "0.75rem" }}
          src={getAssetUrl(picturePath)}
        />
      )}
      <SplitLayout mt="0.25rem">
        <SplitLayout gap="1rem">
          <SplitLayout gap="0.3rem">
            <IconButton onClick={patchLike}>
              {isLiked ? (
                <FavoriteOutlined sx={{ color: primary }} />
              ) : (
                <FavoriteBorderOutlined />
              )}
            </IconButton>
            <Typography>{likeCount}</Typography>
          </SplitLayout>

          <SplitLayout gap="0.3rem">
            <IconButton onClick={() => setIsComments(!isComments)}>
              <ChatBubbleOutlineOutlined />
            </IconButton>
            <Typography>{comments.length}</Typography>
          </SplitLayout>
        </SplitLayout>

        <SplitLayout gap="0.25rem">
          <IconButton>
            <ShareOutlined />
          </IconButton>
          {isOwner && (
            <IconButton onClick={handleDeletePost} aria-label="delete-post">
              {/* Este boton solo aparece en los posts creados por el usuario actual. */}
              <DeleteOutlined />
            </IconButton>
          )}
        </SplitLayout>
      </SplitLayout>
      {isComments && (
        <Box mt="0.5rem">
          {comments.map((comment, i) => (
            <Box key={`${name}-${i}`}>
              <Divider />
              <Typography sx={{ color: main, m: "0.5rem 0", pl: "1rem" }}>
                {comment}
              </Typography>
            </Box>
          ))}
          <Divider />
        </Box>
      )}
    </PanelShell>
  );
};

export default FeedPostCard;
