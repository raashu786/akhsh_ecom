import { TreeView, TreeItem } from "@mui/lab";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useEffect, useState } from "react";
import { getTree } from "./categoryApi";

export default function CategoryTree() {
  const [tree, setTree] = useState([]);

  useEffect(() => {
    getTree().then(res => setTree(res.data));
  }, []);

  const renderTree = (node: any) => (
    <TreeItem key={node.categoryId} nodeId={node.categoryId} label={node.name}>
      {node.children?.map((child: any) => renderTree(child))}
    </TreeItem>
  );

  return (
    <TreeView
      defaultExpandIcon={<ChevronRightIcon />}
      defaultCollapseIcon={<ExpandMoreIcon />}
    >
      {tree.map(renderTree)}
    </TreeView>
  );
}

