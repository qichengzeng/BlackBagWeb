<template>
  <FuncDynamic v-model:funcVisible='funcVisible' :edit_row='edit_row' @updateEditRow='updateEditRow' :func_list='func_list' :keyName='keyName'></FuncDynamic>
  <div>
     <vxe-table
		  ref="tableRef"
		  header-align="center"
		  :row-drag-config="{trigger: 'cell', isCrossDrag: true}"
		  :row-config="{drag: true, keyField: 'id'}"
          show-overflow
          :data="tableData">
		  <vxe-column width="70" align="center" drag-sort/>
          <vxe-column field="act_value" title="实际值" min-width="300" >
            <template #default="{ row }">
               <el-input v-model="row.act_value">
          				   <template #append>
          						 <el-dropdown @command="handleCommand">
          							 <el-button :icon="Menu" />
          						    <template #dropdown>
          						      <el-dropdown-menu>
          						        <el-dropdown-item :command="{type: 'func_generate', row: row, keyName: 'act_value'}">参数构造器</el-dropdown-item>
          						        <el-dropdown-item command="bind_env_params">绑定变量</el-dropdown-item>
          						      </el-dropdown-menu>
          						    </template>
          						  </el-dropdown>
          				   </template>
          			   </el-input>
            </template>
          </vxe-column>
		  <vxe-column title="断言方式" field="method" align="center" width="200">
		  	<template #default="{ row }">
		  		<el-select v-model="row.method" style="width: 100%;">
		  			<el-option v-for="value in method" :label="value" :value="value" ></el-option>
		  		</el-select>
		  	</template>
		  </vxe-column>
          <vxe-column field="exp_value" title="预期值" min-width="300" >
            <template #default="{ row }">
               <el-input v-model="row.exp_value">
				   <template #append>
						 <el-dropdown @command="handleCommand">
							 <el-button :icon="Menu" />
						    <template #dropdown>
						      <el-dropdown-menu>
						        <el-dropdown-item :command="{type: 'func_generate', row: row, keyName: 'exp_value'}">参数构造器</el-dropdown-item>
						        <el-dropdown-item command="bind_env_params">绑定变量</el-dropdown-item>
						      </el-dropdown-menu>
						    </template>
						  </el-dropdown>
				   </template>
			   </el-input>
            </template>
          </vxe-column>
		  <vxe-column title="与或非" field="andOr" align="center" width="120px">
		  	<template #default="{ row }">
		  		<el-select v-model="row.andOr" style="width: 100%;">
		  			<el-option v-for="value in and_or_list" :label="value" :value="value" ></el-option>
		  		</el-select>
		  	</template>
		  </vxe-column>
		  <vxe-column title="最大循环次数" field="max_loop_times" align="center" width="200px">
		  	<template #default="{ row, rowIndex }">
		  		<el-input-number v-if='rowIndex ===0' v-model="row.max_loop_times" :step="1"  :precision="0" :min='1' style="width: 100%;"/>
		  	</template>
		  </vxe-column>
		  <vxe-column title="操作" width="110"  header-align="left">
			  <template #header>
				  <el-tooltip content="新增">
				  	<el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				  </el-tooltip>
			  </template>
			  <template #default="{ row, rowIndex }">
				<el-tooltip content="新增">
					<el-button :icon="Plus" size="small" @click="addJsonParams(row)"></el-button>
				</el-tooltip>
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
	'method': {
		type: Array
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
	  keyName: '',
	  func_values: [],
	  //设置动态函数时的临时变量
	  exportApiVisible: false,
	  and_or_list: ["And", "Or"],
	  json_params:{
	  	id: 0,
	  	act_value: '',//实际值
		exp_value: '',//预期值
	  	method: '',//校验方式
		andOr: 'And' ,//与或非
		max_loop_times: 10, //最大循环次数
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
		   this.keyName = command.keyName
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
