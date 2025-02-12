<template>
  <FuncDynamic v-model:funcVisible='funcVisible' :edit_row='edit_row' @updateEditRow='updateEditRow' :func_list='func_list' keyName='loop_times'></FuncDynamic>
  <div>
     <vxe-table
		  ref="tableRef"
		  :height="height"
		  header-align="center"
		  :row-drag-config="{trigger: 'row', isCrossDrag: true, isSelfToChildDrag:true, isToChildDrag:true}"
		  :row-config="{height: 45, drag:true}"
		  :checkbox-config="{checkField: 'is_required'}"
		  :scroll-y="{enabled: true, gt: 0, mode: 'wheel'}"
          show-overflow
		  :tree-config="treeConfig"
          :data="tableData">
          <vxe-column field="loop_times" title="循环次数" min-width="300" >
            <template #default="{ row }">
               <el-input v-model="row.loop_times">
          				   <template #append>
          						 <el-dropdown @command="handleCommand">
          							 <el-button :icon="Menu" />
          						    <template #dropdown>
          						      <el-dropdown-menu>
          						        <el-dropdown-item :command="{type: 'func_generate', row: row}">参数构造器</el-dropdown-item>
          						        <el-dropdown-item command="bind_env_params">绑定变量</el-dropdown-item>
          						      </el-dropdown-menu>
          						    </template>
          						  </el-dropdown>
          				   </template>
          			   </el-input>
            </template>
          </vxe-column>
		  <vxe-column title="操作" width="60"  header-align="left">
			  <template #header>
				  <el-tooltip content="新增">
				  	<el-button v-if='tableData.length === 0' :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				  </el-tooltip>
			  </template>
			  <template #default="{ row, rowIndex }">
				<el-tooltip content="删除">
					<el-button :icon="Delete" @click="delJsonParams(row)" size="small"></el-button>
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
import FuncDynamic from './FuncDynamic.vue'
import {Delete, Plus, Menu} from '@element-plus/icons-vue'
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
  components: {
  	FuncDynamic,
  },
  props: {
  	'tableData': {
  		type: Array
  	},
  	'height':{
  		default: 500,
  	},
	'func_list':{
		type: Array
	}
  },
  setup() {
  	return {
  		Delete,
  		Plus,
		Menu
  	}
  },
  data () {
    return {
	  exampleVisible: false,
	  explainVisible: false,
	  funcVisible: false,
	  exportVisible: false,
	  //编辑参数说明和参数示例的临时变量
	  edit_row: {},
	  func_values: [],
	  //设置动态函数时的临时变量
	  exportApiVisible: false,
	  treeConfig: {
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
	  	loop_times: '',//参数类型
	  },
    }
  },
  methods: {
	updateEditRow(key, value){
		this.edit_row[key] = value
	},
	handleCommand(command){
	   if(command.type === 'func_generate'){
		   this.funcVisible = true		   
		   this.edit_row = command.row
	   }
	 },
	 getInsertEvent () {
	      const $table = this.$refs.tableRef
	      if ($table) {
	        const insertRecords = $table.getInsertRecords()
	      }
	},
	typeChange(row){
		if (row.type === "object" || row.type === "array"){
			row.value = ''
		}
	},
	pushJsonParams(){
		this.json_params.id = uuidv4()
		this.tableData.push({...this.json_params})
	},
	delJsonParams(row){
		const parentIndex = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(parentIndex, 1)
	},
	addJsonParams(row){
		this.json_params.id = uuidv4()
		this.json_params.level = row.level
		this.json_params.parentId = row.parentId
		const index = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(index + 1, 0, {...this.json_params})
	},
	findIndexById(items, id) {
	  return items.findIndex(item => item.id === id);
	},
  },
  created() {
  }
}
</script>
<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>
