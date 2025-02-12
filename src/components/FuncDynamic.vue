<template>
	<el-dialog v-model="funcVisible" title="动态数据设置" width="1100" append-to-body='append_to_body' :show-close='show_close' >
		<el-row style='background-color: white;'>
		   <el-col :span="14">
			   <el-table :data="func_params" empty-text="选择函数自动带出参数" :span-method="spanMethod">
			   	<el-table-column label="参数名" prop="type" align="center" min-width="150px">
			   		<template #default="scope">
			   			<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.params_name" disabled></el-input>
			   		</template>
			   	</el-table-column>
			   	<el-table-column label="参数类型" prop="type" align="center" width="150px">
			   		<template #default="scope">
			   			<el-select v-model="scope.row.type" style="width: 100%;" disabled>
			   				<template  v-for="value in type_list">
			   					<el-option  v-if="(step_type === StepType.Selenium && scope.$index ===0  && value === 'Obj')|| (step_type === StepType.Selenium &&scope.$index !=0)" :label="value" :value="value" ></el-option>
			   					<el-option  v-if="(step_type != StepType.Selenium && value != 'Obj')" :label="value" :value="value" ></el-option>
			   				</template>
			   			</el-select>
			   		</template>
			   	</el-table-column>
			   	<el-table-column label="参数值" prop="exp" align="center" min-width="200px">
			   		<template #default="scope">
						<el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" :disabled="readOnly" placeholder="请输入预期值"></el-input>
						<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
						<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
						<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/>
			   		</template>
			   	</el-table-column>
			   </el-table>
		   </el-col>
		   <el-col :span='1'></el-col>
		   <el-col :span='9' style='margin-top: 10px;'>
				<el-row>
					<el-col :span='18'>
						<el-cascader @change="actionChange()" collapse-tags v-model='this.func_values' :options="func_list" :props="editProps" filterable placeholder="请选择函数类型" style="width: 300px;"/>
					</el-col>
					<el-col :span='6'>
						<el-button  type='primary' @click="singleRunFunction()" style='margin-left: 20px;'>运行</el-button>
					</el-col>
				</el-row>
				<el-row style='background-color: white;'>
					<el-col :span=24>
						<el-collapse v-model="activeNames" style="margin-top: 15px;">
						      <el-collapse-item title="函数说明" name="1">
								<div>{{ func_desc }}</div>
						      </el-collapse-item>
							  <el-collapse-item title="函数运行结果" name="2">
								  <div>{{ func_run_result }}</div>
							  </el-collapse-item>
						</el-collapse>
					</el-col>
				</el-row>
		   </el-col>
		</el-row>
	    <template #footer>
	      <div class="dialog-footer">
			<el-button @click="funcVisible = false">取消</el-button>
	        <el-button type="primary" @click="insertStaticResult()">插入静态处理结果</el-button>
			<el-button type="primary" @click="insertDynamicResult()">插入动态处理结果</el-button>
	      </div>
	    </template>
	</el-dialog>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom, Loading, VideoPause} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'

export default{
	computed:{
		...mapState(['projectInfo']),
		funcVisible: {
			get(){
				return this.funcVisible
			},
			set(value){
				this.$emit('update:funcVisible', value)
			}
		},
	},
	emits: ['update:funcVisible'],
	props: {
		'funcVisible': {
			type: Boolean,
			default: false
		},
		'edit_row':{
			type: Object,
		},
		'func_list':{
			type: Array
		},
		'keyName': {
			type: String,
			default: 'value',
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			Loading,
			EditPen,
			CopyDocument,
			Top,
			Bottom,
		}
	},
	// props: ['keyData', 'step_type', 'function_name'],
	data() {
		return {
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
			// func_list: [],
			func_values: [],
			func_desc: "",
			func_params: [],
			func_run_result: '',
			type_list: ['Str', 'Int', 'Float', "Dict", "List", 'Bool'],
		}
	},
	methods: {
		updateEditRow(key, value) {
		      this.$emit('updateEditRow', key, value);
		},
		insertStaticResult(){
			if (this.func_run_result === ''){
				ElMessage({
				  type: 'error',
				  message: '请先执行函数获取执行结果',
				})
			}else{
				this.updateEditRow(this.keyName, this.func_run_result)
				this.$emit('update:funcVisible', false)
			}
		},
		insertDynamicResult(){
			if (this.func_values.length !==0){
				let paramsKeyParts = [];
				for (let param of this.func_params) {
				  let formattedParam;
				  switch (param.type) {
				    case "Str":
				      formattedParam = `${param.value}`;
				      break;
				    case "Int":
				      formattedParam = `int(${param.value})`;
				      break;
				    case "Float":
				      formattedParam = `float(${param.value})`;
				      break;
				    case "Dict":
				      formattedParam = `dict(${param.value})`;
				      break;
				    case "List":
				      formattedParam = `list(${param.value})`;
				      break;
				    default:
				      formattedParam = `bool(${param.value})`;
				      break;
				  }
				  paramsKeyParts.push(formattedParam);
				}
				const params_key = paramsKeyParts.join(',');
				const function_name = this.func_values[this.func_values.length - 1]
				if(params_key === ''){
					this.updateEditRow(this.keyName, `f{${function_name}}`)
				}else{
					this.updateEditRow(this.keyName, `f{${function_name},${params_key}}`)
				}
				
				this.$emit('update:funcVisible', false)
			}else{
				ElMessage({
				  type: 'error',
				  message: '请先选择函数',
				})
			}
			
		},
		actionChange(){
			const step_type = this.func_values[0]
			const function_name = this.func_values[this.func_values.length - 1]
			if (step_type === this.StepType.PlatformSystemFunction){
				this.getSystemFunctionDoc(function_name)
			}
		},
		async getSystemFunctionDoc(step_key){
			const response = await this.$api.getSystemFunctionDoc({step_key: step_key, docs_type: true})
			if (response.status === 200){
				this.func_desc = response.data.result.doc
				this.func_params = response.data.result.params
			}
		},
		async singleRunFunction(){
			if (this.func_values.length !==0){
				const function_name = this.func_values[this.func_values.length - 1]
				const response = await this.$api.singleRunFunction({function_name: function_name, params: this.func_params})
				if (response.status === 200){
					this.func_run_result = response.data.result.result
				}
			}else{
				ElMessage({
				  type: 'error',
				  message: '请先选择函数',
				})
			}
			
		},
		funcVisible: {
			get(){
				return this.modelValue
			},
			set(value){
				this.$emit('update:modelValue', value)
			}
		}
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