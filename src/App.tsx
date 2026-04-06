import React, { useState, useEffect, useMemo } from 'react';
import KnowledgeGraph from './components/KnowledgeGraph';
import { Network } from 'lucide-react';
import staticData from './data.json';

export default function App() {
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));

  // Calculate visible graph based on expanded nodes
  const visibleGraph = useMemo(() => {
    const visibleNodeIds = new Set<string>(['root']);
    
    // Find all nodes connected to expanded nodes
    staticData.links.forEach(link => {
      if (!link.source || !link.target) return;
      const sourceId = typeof link.source === 'object' ? (link.source as any).id : link.source;
      const targetId = typeof link.target === 'object' ? (link.target as any).id : link.target;
      
      if (expandedNodes.has(sourceId)) {
        visibleNodeIds.add(sourceId);
        visibleNodeIds.add(targetId);
      }
      if (expandedNodes.has(targetId)) {
        visibleNodeIds.add(sourceId);
        visibleNodeIds.add(targetId);
      }
    });

    const vNodes = staticData.nodes.filter(n => visibleNodeIds.has(n.id)).map(n => {
      const hasHidden = staticData.links.some(l => {
        if (!l.source || !l.target) return false;
        const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
        const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;
        if (sourceId === n.id && !visibleNodeIds.has(targetId)) return true;
        if (targetId === n.id && !visibleNodeIds.has(sourceId)) return true;
        return false;
      });
      return { ...n, hasHiddenChildren: hasHidden };
    });

    const vLinks = staticData.links.filter(l => {
      if (!l.source || !l.target) return false;
      const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
      const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;
      return visibleNodeIds.has(sourceId) && visibleNodeIds.has(targetId);
    });

    return { nodes: vNodes, links: vLinks };
  }, [expandedNodes]);

  const handleNodeClick = (node: any) => {
    setSelectedNode(node);
    
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(node.id)) {
        // If it's root, don't collapse it completely, maybe just leave it
        if (node.id !== 'root') {
          next.delete(node.id);
        }
      } else {
        next.add(node.id);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#f4ebd0] text-[#3e2723] flex flex-col font-serif">
      {/* Header */}
      <header className="bg-[#5c1a1b] border-b border-[#3e2723] p-4 flex items-center justify-between shadow-md relative z-10">
        <div className="flex items-center gap-3">
          <Network className="w-6 h-6 text-[#f4ebd0]" />
          <h1 className="font-bold text-lg text-[#f4ebd0] tracking-wider">大明宫知识图谱 (Daming Palace Knowledge Graph)</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar */}
        <div className="w-full lg:w-80 bg-[#e8dcc4] border-r border-[#bcaaa4] p-6 flex flex-col gap-6 overflow-y-auto shadow-inner">
          <div>
            <h2 className="text-sm font-bold text-[#5c1a1b] uppercase tracking-wider mb-3 border-b border-[#bcaaa4] pb-2">使用说明</h2>
            <p className="text-sm text-[#5d4037] leading-relaxed">
              这是一个关于唐代大明宫的动态知识图谱。<br/><br/>
              • 初始仅展示核心框架。<br/>
              • <b>点击节点</b>即可展开或收起相关的关联信息，并在此处查看详情。<br/>
              • 拖拽节点可以调整布局，滚动鼠标可以缩放。
            </p>
          </div>

          {selectedNode && (
            <div className="mt-2 border-t border-[#bcaaa4] pt-6 flex flex-col gap-4">
              <h2 className="text-sm font-bold text-[#5c1a1b] uppercase tracking-wider mb-1 border-b border-[#bcaaa4] pb-2">节点详情</h2>
              
              <div className="bg-[#f4ebd0] rounded-sm p-4 border border-[#bcaaa4] shadow-sm">
                <h3 className="text-xl font-bold text-[#5c1a1b] mb-2">{selectedNode.label}</h3>
                <p className="text-xs text-[#8d6e63] mb-3 font-sans">ID: {selectedNode.id}</p>
                
                {/* Image Placeholder */}
                <div className="w-full aspect-video bg-[#d7ccc8] rounded-sm mb-4 overflow-hidden border border-[#bcaaa4] flex items-center justify-center relative">
                  {/* TODO: Replace src with actual image URL based on selectedNode.id */}
                  <img 
                    src={`https://picsum.photos/seed/${selectedNode.id}/400/300?grayscale&blur=2`} 
                    alt={selectedNode.label}
                    className="w-full h-full object-cover opacity-80 mix-blend-multiply"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-[#5c1a1b] font-bold text-sm bg-[#f4ebd0]/80 px-2 py-1 rounded">图片占位 (Image Placeholder)</span>
                  </div>
                </div>

                {/* Text Description Placeholder */}
                <div className="text-sm text-[#3e2723] leading-relaxed space-y-2">
                  <p>
                    {/* TODO: Replace with actual description based on selectedNode.id */}
                    此处为【{selectedNode.label}】的详细介绍文本占位符。您可以在代码中根据节点的 ID ({selectedNode.id}) 动态加载并替换这里的文字内容。
                  </p>
                  <p>
                    大明宫是唐帝国最宏伟壮丽的宫殿建筑群，也是当时世界上面积最大的宫殿建筑群。这里的文字将为您详细讲述该节点的历史背景、建筑特色或相关人物故事。
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#d7ccc8] flex justify-between items-center">
                  <span className="text-xs text-[#5d4037]">节点状态:</span>
                  <span className="text-xs font-semibold text-[#5c1a1b] bg-[#e8dcc4] px-2 py-1 rounded-sm border border-[#bcaaa4]">
                    {expandedNodes.has(selectedNode.id) ? '已展开' : '已收起'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Graph Area */}
        <div className="flex-1 relative p-4 lg:p-6 bg-[#f4ebd0]">
          <KnowledgeGraph data={visibleGraph} onNodeClick={handleNodeClick} />
        </div>
      </main>
    </div>
  );
}
