<template>
   <div>
	<FuncDynamic v-model:funcVisible='funcVisible' :edit_row='edit_row' @updateEditRow='updateEditRow' :func_list='func_list' keyName='loop_times'></FuncDynamic>
    <vxe-table
		  header-align="center"
		  :row-drag-config="{trigger: 'cell', isCrossDrag: true}"
		  :row-config="{drag: true, keyField: 'id'}"
          show-overflow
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
	},
	components: {
		FuncDynamic,
	},
	props: {
		'tableData': {
			type: Array,
			default: []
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
		  funcVisible: false,
		  //编辑参数说明和参数示例的临时变量
		  edit_row: {},
		  func_values: [],
		  //设置动态函数时的临时变量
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
		pushJsonParams(){
			this.json_params.id = uuidv4()
			this.tableData.push({...this.json_params})
		},
		delJsonParams(row){
			const parentIndex = this.findIndexById(this.tableData, row.id)
			this.tableData.splice(parentIndex, 1)
		},
		findIndexById(items, id) {
		  return items.findIndex(item => item.id === id);
		},
	},
}
</script>
<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>
