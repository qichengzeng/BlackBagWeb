<template>
	<el-drawer size='90%' v-model="chooseElementVisible"  width='1300'  :z-index='9998' fullscreen='true'  destroy-on-close :with-header="false" direction='ttb'>
	    <ElementList :isCanChoose='isCanChoose' v-model:chooseElementVisible='chooseElementVisible' @setElementData='setElementData' :obj='func_params[index]'></ElementList>
	</el-drawer>
	<el-row style='background-color: white;'>
	   <el-col :span="10">
		   <el-table :data="func_params" empty-text="选择函数自动带出参数" :span-method="spanMethod">
			<el-table-column label="参数名" prop="type" align="center" min-width="150px">
				<template #default="scope">
					<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.params_name" disabled></el-input>
				</template>
			</el-table-column>
			<el-table-column label="参数类型" prop="type" align="center" width="150px">
				<template #default="scope">
					<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.type" disabled></el-input>
				</template>
			</el-table-column>
			<el-table-column label="参数值" prop="exp" align="center" min-width="200px">
				<template #default="scope">
					<!-- <el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" :disabled="readOnly" placeholder="请输入预期值"></el-input>
					<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
					<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
					<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/> -->
					<el-input v-if="scope.row.type ==='EleObject'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" readonly="true" placeholder="请选择元素对象" @focus="handleFocus(scope.$index)">
						<template #append>
						    <el-button type='success' @click="choose(scope.$index)">选择</el-button>
						</template>
					</el-input>
					<FuncAndParams :bind_case_data='bind_case_data' v-else :value='scope.row.value' :row='row'  :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateValue(scope.row, $event)"></FuncAndParams>
				</template>
			</el-table-column>
		   </el-table>
	   </el-col>
	   <el-col :span='1'></el-col>
	   <el-col :span='13' style='margin-top: 10px;'>
		   <el-row style='background-color: white;'>
		   	<el-col :span=24>
		   		<el-collapse v-model="activeNames" style="margin-top: 15px;">
		   			  <el-collapse-item title="关键字名称" name="1">
		   				<BodyEdit v-model='seleniumFuncData.name' lang='text' height="50px"></BodyEdit>
		   			  </el-collapse-item>
		   		</el-collapse>
		   	</el-col>
		   </el-row>
			<el-row style='background-color: white;'>
				<el-col :span=24>
					<el-collapse v-model="activeNames" style="margin-top: 15px;">
						  <el-collapse-item title="函数体" name="1">
							<BodyEdit v-model='seleniumFuncData.script' lang='python' height="400px"></BodyEdit>
						  </el-collapse-item>
					</el-collapse>
				</el-col>
			</el-row>
	   </el-col>
	</el-row>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import {mapState, mapActions, mapGetters} from 'vuex'
import BodyEdit from './BodyEdit.vue'
import ElementList from './ElementList.vue'
import FuncAndParams from './FuncAndParams.vue'

export default{
	computed:{
		...mapState(['projectInfo']),
	},
	components:{
		BodyEdit,
		ElementList,
		FuncAndParams,
	},
	props: {
		'seleniumFuncData': {
			type: Object,
		},
		'func_params':{
			type: Array,
		},
		'value': {
			type: String,
		},
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'func_list': {
			type: Array
		},
		'bind_env_params':{
			type: Array
		},
		'bind_case_data':{
			type: Array
		},
		'case_params_data':{
			type: Array,
			default: [],
		},
		'check_method':{
			type: Array,
		},
		'steps':{
			type: Array,
		},
		'step_index':{
			type: Number
		}
	},
	data() {
		return {
			index: '',
			isCanChoose: true,
			chooseElementVisible: false,
			localValue: this.value,
			activeNames: '1',
			StepType:{
				PlatformSystemFunction: -1,   
				UserCustomizeFunction: 1,     
				Request: 1,                  
				Selenium: 2,                  
				ComStep:3,                 
				UserCustomizeScript: 4
			},
			editProps:{
			 	emitPath: true,
			 	value: 'id',
			 	label: 'name',
			},
			show_close: false,
			append_to_body: true,
			funcVisible: false,
			// func_list: [],
			func_values: [],
			func_script: "",
			func_desc: "",
			func_package: '',
			func_name: '',
			func_run_result: '',
			type_list: ['Str', 'Int', 'Float', "Dict", "List", 'Bool'],
		}
	},
	methods: {
		handleUpdateValue(row, newValue) {
		      row.value = newValue; // 更新父组件的数据
		},
		handleFocus(index) {
			this.index = index
			this.isCanChoose = false
			this.chooseElementVisible = true
		},
		choose(index) {
			this.index = index
			this.isCanChoose = true
			this.chooseElementVisible = true
		},
		setElementData(data){
			this.chooseElementVisible = false
			this.func_params[this.index]['value'] = data.id
		},
	},
	created() {
		console.log(this.func_params, 'test')
	}
}

</script>

<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}
	.el-button{
		width: 70px;
	}
</style>