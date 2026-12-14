(function () {
  'use strict';

  const targets = {
    counts: '[data-anno="assoc-layer-stats"]',
    existingNodes: '#modal-search',
    reservedNodes: '[data-anno="assoc-reserved-nodes"]',
    exportScope: '#association-export-title',
    exportSample: '[data-anno="assoc-export-current-vs-sample"]'
  };

  function closeExportPreview() {
    const overlay = document.getElementById('association-export-overlay');
    if (overlay && !overlay.hidden && window.AssociationExport) window.AssociationExport.closePreview({ annotation: true });
  }

  function closeNodeSelector() {
    const modal = document.getElementById('modal');
    if (modal && modal.style.display !== 'none') closeModal();
  }

  function revealNodeSelector() {
    closeExportPreview();
    const modal = document.getElementById('modal');
    // 已打开时保留当前待选项；标注不会勾题、选节点或确认关联。
    if (modal && modal.style.display !== 'none' && modalPending) return;
    for (let level = 0; level < activeLayers; level++) {
      const question = getQuestionsForLayer(level).find(item => layerSelected[level].has(item.id));
      if (question) {
        openModal(question.id, level, null, { focus: false });
        return;
      }
    }
    // 无可用题目时维持窗口隐藏，由运行时给出标准的无法定位提示。
    return;
  }

  function nextFrame() {
    return new Promise(resolve => requestAnimationFrame(() => resolve()));
  }

  window.AnnotationConfig = {
    enabled: true,
    mode: 'b-drawer',
    editable: false,
    projectId: 'tcs-ab4783e3',
    dataVersion: '20261009-drawer-v1',
    page: 'association',
    pageTitle: '逻辑树关联配置 · 交互与规则',
    introTitle: '本次调整逻辑',
    introPoints: [
      '进入页面时不自动打开“选择维度节点”。勾选题目或点击“配置维度／重新选择”后，再打开节点选择窗口。',
      '两张示例问卷的第一层各提供 3 道题；“外观分析树”第一层可选“外观、车身颜色、漆面质量”3 个维度，后两个维度各有可继续选择的第二层节点。',
      '同一道题可多选当前层级的现有维度节点，题目在该层仍只显示一次，已关联节点并列显示。“困扰度”和“最近发生时间”属于系统保留节点，只能单选，且不能与普通节点同时选择。',
      '下层题目只能关联上层已选维度的直接子节点；上层选中多个节点时，分别提供对应的后续节点。修改上层关联后，仍符合范围的下层关联保留，超出范围的自动清除。',
      '第二层及以后按“来源父题”分组。“题目选择”后的按钮可展开或收起本层全部分组；来源父题有多个子题目 ID 时，父题旁的按钮可单独控制该组。收起后只显示来源父题，已勾选题目及维度关联不清除。',
      '各层题目数及已配置数按题目 ID 去重，完成节点关联才计为已配置。当前配置导出仍按每题一行保留完整 L1～L5 路径，不受分组收起、搜索或预览分页影响。'
    ],
    revealTarget: function (annotation) {
      const target = annotation && annotation.target;
      if (target === targets.counts) {
        closeExportPreview();
        closeNodeSelector();
      } else if (target === targets.existingNodes || target === targets.reservedNodes) {
        revealNodeSelector();
      } else if (target === targets.exportScope || target === targets.exportSample) {
        closeNodeSelector();
        if (!window.AssociationExport || !window.AssociationExport.openPreview) throw new Error('导出预览尚未就绪');
        window.AssociationExport.openPreview({ annotation: true });
      }
      return nextFrame();
    }
  };
})();
