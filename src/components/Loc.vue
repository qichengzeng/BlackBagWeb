<template>
  <div>
     <vxe-table
		  ref="tableRef"
		  :height="height"
		  header-align="center"
		  :edit-config="{trigger: 'click', mode: 'cell', showIcon: false, autoClear: false}"
		  :row-drag-config="{trigger: 'cell', isCrossDrag: true}"
		  :row-config="{height: 45, drag:true, keyField: 'id'}"
          show-overflow
		  :tree-config="treeConfig"
          :data="tableData">
		  <vxe-column width="70" align="center" drag-sort/>
          <vxe-column field="by" title="元素定位方式" width="240" :edit-render="{autofocus: true}" align="center">
            <template #edit="{ row, rowIndex }">
				<el-select
				    v-model="row.by"
				    filterable
				    default-first-option
				    :reserve-keyword="false"
					size='large'
					class="select"
					popper-class='select-dropdown-rounded'
				    placeholder="请选择元素定位方式"
				  >
				    <el-option
				      v-for="item in by_list"
				      :key="item"
				      :label="item"
				      :value="item"
				    />
				  </el-select>
            </template>
          </vxe-column>
          <vxe-column field="value" title="元素定位值" min-width="310" align='center' :edit-render="{autofocus: true}">
			  <template #edit="{ row }">
			    <el-input v-model="row.value" placeholder="请输入元素定位值" size='large' class='input'></el-input>
			  </template>
		  </vxe-column>
		  <vxe-column title="操作" width="120"  header-align="center">
			  <template #header>
				  <el-tooltip content="新增">
				  	<el-button :icon="Plus"  @click="pushJsonParams" size='large' circle></el-button>
				  </el-tooltip>
			  </template>
			  <template #default="{ row, rowIndex }">
				<el-tooltip content="新增">
					<el-button :icon="Plus"  @click="addJsonParams(row)" size='large' circle></el-button>
				</el-tooltip>
				<el-tooltip content="删除">
					<el-button :icon="Delete" @click="delJsonParams(row)"  size='large' circle></el-button>
				</el-tooltip>
			  </template>
		  </vxe-column>
        </vxe-table>
  </div>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import {v4 as uuidv4} from 'uuid'
import {mapState, mapActions, mapGetters} from 'vuex'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, Menu, UploadFilled, Setting, Loading} from '@element-plus/icons-vue'
export default {
  computed:{
  	...mapState(['projectInfo']),
  	editOption(){
  		return {
  			enablesBasicAutocompletion: true,
  			enableSnippets: true,
  			enableLiveAutocompletion: true,
  			tabSize: 4,
  			fontSize: 18,
  			useworker: true,
  			ShowPrintMargin: false,
  			enableMultiselect: true,
  			showFoldwidgets: true,
  			fadeFoldwidgets: true,
  			wrap:true,
  		}
  	},
  },
  props: {
  	'tableData': {
  		type: Array,
  	},
  	'height':{
  		default: 150,
  	},
  },
  setup() {
  	return {
  		Delete,
  		Plus,
  		View,
  		EditPen,
  		Connection,
  		Top,
  		Bottom,
  		CopyDocument,
  		UploadFilled,
  		Setting,
  		Loading,
		Menu
  	}
  },
  data () {
    return {
	  by_list:[
	  	'id',
	  	'xpath',
	  	'link text',
	  	'partial link text',
	  	'name',
	  	'tag name',
	  	'class name',
	  	'css selector',
	  	'-ios predicate string',
	  	'-ios class chain',
	  	'-android uiautomator',
	  	'-android viewtag',
	  	'-android datamatcher',
	  	'-android viewmatcher',
	  	'accessibility id',
	  	'-image',
	  	'-custom',
	  	'-flutter semantics label',
	  	'-flutter type',
	  	'-flutter key',
	  	'-flutter text',
	  	'-flutter text containing'
	  ],
	  showOverflow: true,
	  exampleVisible: false,
	  explainVisible: false,
	  funcVisible: false,
	  exportVisible: false,
	  exportApiVisible: false,
	  show_close: false,
	  //编辑参数说明和参数示例的临时变量
	  edit_row: {},
	  func_values: [],
	  //设置动态函数时的临时变量
	  exportApiVisible: false,
	  show_close: false,
	  loadApiVisible: false,
	  treeConfig: {
		accordion: true,
		transform: true,
		rowField: 'id',
		parentField: 'parentId',
		iconOpen: 'vxe-icon-square-minus',
		iconClose: 'vxe-icon-square-plus',
		expandAll: true,
		expandRowKeys: []
	  },
	  editProps:{
	   	emitPath: true,
	   	value: 'id',
	   	label: 'name',
	  },
	  json_params:{
	  	id: 0,
	  	value: '',//参数值
		by: 'xpath',
		parentId: null
	  },
    }
  },
  methods: {
	pushJsonParams(){
		this.json_params.id = uuidv4()
		this.json_params.parentId = null
		this.tableData.push({...this.json_params})
	},
	findAllChildrenIndexes(data, parentId, indexes = []) {
	  data.forEach((item, index) => {
	    if (item.parentId === parentId) {
	      indexes.push(index);
	      this.findAllChildrenIndexes(data, item.id, indexes);
	    }
	  });
	  return indexes;
	},
	delJsonParams(row){
		const chirlrenIndexs = this.findAllChildrenIndexes(this.tableData, row.id)
		// chirlrenIndexs.push(parentIndex)
		// chirlrenIndexs.sort((a, b) => a - b);
		for (let index = chirlrenIndexs.length - 1; index >= 0; index--) {
			this.tableData.splice(chirlrenIndexs[index], 1)
		}
		const parentIndex = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(parentIndex, 1)
	},
	addJsonParams(row){
		this.json_params.id = uuidv4()
		this.json_params.parentId = row.parentId
		const index = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(index + 1, 0, {...this.json_params})
	},
	findIndexById(items, id) {
	  return items.findIndex(item => item.id === id);
	},
	setExplainValue(row){
		this.explainVisible = true
		this.edit_row = row
	},
  }
}
</script>
<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>
